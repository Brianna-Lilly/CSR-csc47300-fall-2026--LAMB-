interface ClockProps {
  now: Date;
  isNight: boolean;
}

function Clock({ now, isNight }: ClockProps) {
  return (
    <div className="clock-pill" aria-label="Current time">
      <span aria-hidden="true">{isNight ? '🌙' : '☀️'}</span>{' '}
      {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
    </div>
  );
}

export default Clock;