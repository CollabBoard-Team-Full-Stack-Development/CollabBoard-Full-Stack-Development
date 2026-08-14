import React, { useEffect, useState } from 'react';

import Modal from '../layout/Modal';
import Button from '../layout/Button';

import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';


export const NewReminderModal = ({
  isOpen,
  onClose,
  initialDate = null
}) => {

  const {
    addReminder
  } = useApp();

  const {
    currentUser
  } = useAuth();


  // ---------------------------------------------------------
  // FORM STATE
  // ---------------------------------------------------------

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(initialDate || '');
  const [time, setTime] = useState('09:00');
  const [priority, setPriority] = useState('Medium');


  // ---------------------------------------------------------
  // UPDATE DATE WHEN OPENED FROM CALENDAR
  // ---------------------------------------------------------

  useEffect(() => {

    if (isOpen && initialDate) {
      setDate(initialDate);
    }

  }, [isOpen, initialDate]);


  // ---------------------------------------------------------
  // CLOSE
  // ---------------------------------------------------------

  if (!isOpen) return null;


  // ---------------------------------------------------------
  // SUBMIT
  // ---------------------------------------------------------

  const handleSubmit = (e) => {

    e.preventDefault();


    if (!title.trim() || !date) {
      return;
    }


    addReminder({

      title: title.trim(),

      description: description.trim(),

      date,

      time,

      priority,

      userId: currentUser?.id

    });


    // -------------------------------------------------------
    // RESET
    // -------------------------------------------------------

    setTitle('');
    setDescription('');
    setDate('');
    setTime('09:00');
    setPriority('Medium');


    onClose();
  };


  return (

    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Reminder"
    >

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >


        {/* =================================================
            REMINDER TITLE
            ================================================= */}

        <div>

          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Reminder Title *
          </label>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Submit project report"
            className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
          />

        </div>


        {/* =================================================
            DESCRIPTION
            ================================================= */}

        <div>

          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Description
          </label>

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add any additional information..."
            className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple resize-none"
          />

        </div>


        {/* =================================================
            DATE + TIME
            ================================================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">


          {/* DATE */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Date *
            </label>

            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            />

          </div>


          {/* TIME */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Time
            </label>

            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            />

          </div>

        </div>


        {/* =================================================
            PRIORITY
            ================================================= */}

        <div>

          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Priority
          </label>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
          >

            <option value="Low">
              Low
            </option>

            <option value="Medium">
              Medium
            </option>

            <option value="High">
              High
            </option>

          </select>

        </div>


        {/* =================================================
            FOOTER
            ================================================= */}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">

          <Button
            variant="ghost"
            onClick={onClose}
          >
            Cancel
          </Button>


          <Button
            type="submit"
            variant="primary"
          >
            Save Reminder
          </Button>

        </div>

      </form>

    </Modal>

  );
};


export default NewReminderModal;