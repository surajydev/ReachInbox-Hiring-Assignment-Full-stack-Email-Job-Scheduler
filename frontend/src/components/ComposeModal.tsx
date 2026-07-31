import React, { useState, useEffect, useCallback } from 'react';
import Modal from './ui/Modal';
import Input from './ui/Input';
import Button from './ui/Button';
import FileUpload from './ui/FileUpload';
import type { Sender, ScheduleEmailRequest } from '../types';
import { getSenders, scheduleEmails } from '../services/api';
import toast from 'react-hot-toast';

interface ComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ComposeModal: React.FC<ComposeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [senders, setSenders] = useState<Sender[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [recipients, setRecipients] = useState<string[]>([]);
  const [senderId, setSenderId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [delayBetween, setDelayBetween] = useState(2);
  const [hourlyLimit, setHourlyLimit] = useState(200);

  const fetchSenders = useCallback(async () => {
    try {
      const data = await getSenders();
      setSenders(data);
      if (data.length > 0 && !senderId) {
        setSenderId(data[0].id);
      }
    } catch {
      toast.error('Failed to load senders');
    }
  }, [senderId]);

  useEffect(() => {
    if (isOpen) {
      fetchSenders();
      // Set default start time to 5 minutes from now
      const now = new Date();
      now.setMinutes(now.getMinutes() + 5);
      const localISO = now.toISOString().slice(0, 16);
      setStartTime(localISO);
    }
  }, [isOpen, fetchSenders]);

  const resetForm = () => {
    setSubject('');
    setBody('');
    setRecipients([]);
    setSenderId(senders[0]?.id || '');
    setDelayBetween(2);
    setHourlyLimit(200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (recipients.length === 0) {
      toast.error('Please upload a CSV/TXT file with email addresses');
      return;
    }
    if (!subject.trim()) {
      toast.error('Subject is required');
      return;
    }
    if (!body.trim()) {
      toast.error('Body is required');
      return;
    }

    setIsSubmitting(true);
    try {
      const request: ScheduleEmailRequest = {
        recipients,
        subject: subject.trim(),
        body: body.trim(),
        senderId,
        startTime: new Date(startTime).toISOString(),
        delayBetweenSeconds: delayBetween,
        hourlyLimit,
      };

      const result = await scheduleEmails(request);
      toast.success(result.message);
      resetForm();
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to schedule emails');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Compose New Email" maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Sender Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Sender
          </label>
          <select
            value={senderId}
            onChange={(e) => setSenderId(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            {senders.map((sender) => (
              <option key={sender.id} value={sender.id}>
                {sender.name} ({sender.email})
              </option>
            ))}
          </select>
        </div>

        {/* File Upload */}
        <FileUpload onFileLoaded={setRecipients} />

        {/* Subject */}
        <Input
          label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Enter email subject"
          required
        />

        {/* Body */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Body
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Enter email body (HTML supported)"
            rows={5}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
            required
          />
        </div>

        {/* Schedule Config */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Start Time"
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
          <Input
            label="Delay Between (sec)"
            type="number"
            min={1}
            value={delayBetween}
            onChange={(e) => setDelayBetween(parseInt(e.target.value) || 2)}
          />
          <Input
            label="Hourly Limit"
            type="number"
            min={1}
            value={hourlyLimit}
            onChange={(e) => setHourlyLimit(parseInt(e.target.value) || 200)}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <p className="text-sm text-gray-500">
            {recipients.length > 0
              ? `${recipients.length} recipient${recipients.length !== 1 ? 's' : ''} loaded`
              : 'No recipients loaded'}
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              isLoading={isSubmitting}
              disabled={recipients.length === 0}
            >
              Schedule Emails
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default ComposeModal;
