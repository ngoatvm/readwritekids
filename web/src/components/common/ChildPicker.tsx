import React from 'react';
import { useLearnerStore } from '../../stores/learnerStore';

/** Row of the account's children. Choosing one makes them the active learner. */
export const ChildPicker: React.FC<{ onChosen?: () => void }> = ({ onChosen }) => {
  const children = useLearnerStore((s) => s.children);
  const activeId = useLearnerStore((s) => s.child?.id);
  const switchChild = useLearnerStore((s) => s.switchChild);
  return (
    <div role="group" aria-label="Who is learning?" className="flex flex-wrap gap-3">
      {children.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === activeId}
          onClick={() => {
            void switchChild(c.id).then(onChosen);
          }}
          className={`flex min-h-[64px] items-center gap-2 rounded-full border-[3px] px-4 py-2 text-lg font-bold focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
            c.id === activeId ? 'border-primary-600 bg-primary-600 text-white' : 'border-primary-600 bg-white text-accent-600'
          }`}
        >
          <span aria-hidden="true" className="text-3xl">
            {c.avatar}
          </span>
          {c.nickname}
        </button>
      ))}
    </div>
  );
};
