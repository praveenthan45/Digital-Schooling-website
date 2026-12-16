import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/FormControls';
import { Button } from '@/components/ui/Button';
import { inquiryService } from '@/services/inquiryService';
import { isValidIndianPhone } from '@/utils/validators';

export function CounsellingModal({ open, onClose }) {
  const [form, setForm] = useState({
    parentName: '',
    phone: '',
    district: 'Chennai',
    grade: 'Class 1 – 5',
    preferredLanguage: 'Tamil',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.parentName.trim()) {
      setError('Please enter parent or guardian name.');
      return;
    }
    if (!isValidIndianPhone(form.phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setError('');
    setSubmitting(true);
    const res = await inquiryService.requestCounselling(form);
    setSubmitting(false);
    setConfirmation(res.data);
  };

  const resetAndClose = () => {
    setConfirmation(null);
    setError('');
    onClose();
  };

  return (
    <Modal open={open} onClose={resetAndClose} title="Book Free Academic Counselling (IST)">
      {confirmation ? (
        <div className="space-y-4 py-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h4 className="font-display text-lg font-bold text-foreground">
            Callback Scheduled — {confirmation.ticketId}
          </h4>
          <p className="text-sm text-muted-foreground">
            Our {confirmation.preferredLanguage}-speaking academic counsellor will call{' '}
            <strong>{confirmation.phone}</strong> {confirmation.callbackWindow}.
          </p>
          <Button onClick={resetAndClose} className="w-full">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Speak with our academic advisor in Tamil or English about Samacheer Kalvi alignment,
            INR fee plans, and daily IST schedules.
          </p>
          <Input
            id="modal-parent-name"
            label="Parent / Guardian Name"
            placeholder="e.g., Senthil Kumar"
            value={form.parentName}
            onChange={(e) => setForm({ ...form, parentName: e.target.value })}
            required
          />
          <Input
            id="modal-phone"
            label="Indian Mobile Number (+91)"
            placeholder="e.g., 9840012345"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              id="modal-district"
              label="District / City"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
            >
              <option>Chennai</option>
              <option>Coimbatore</option>
              <option>Madurai</option>
              <option>Tiruchirappalli</option>
              <option>Salem</option>
              <option>Tirunelveli</option>
              <option>Puducherry</option>
              <option>Bengaluru</option>
              <option>Other South India</option>
            </Select>
            <Select
              id="modal-grade"
              label="Target Grade"
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
            >
              <option>LKG / UKG</option>
              <option>Class 1 – 5</option>
              <option>Class 6 – 8</option>
              <option>Class 9 – 10 (SSLC)</option>
              <option>Class 11 – 12 (HSC)</option>
            </Select>
          </div>
          <Select
            id="modal-lang"
            label="Preferred Counselling Language"
            value={form.preferredLanguage}
            onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
          >
            <option value="Tamil">Tamil (தமிழ்)</option>
            <option value="English">English</option>
          </Select>

          {error && <p className="text-sm font-medium text-destructive">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={submitting}>
              {submitting ? 'Scheduling...' : 'Request IST Callback'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
