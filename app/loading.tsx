export default function Loading() {
  return (
    <>
      <div className="skel" style={{ height: 40, width: 260 }} />
      <div className="main">
        <div className="weekview">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="skel" style={{ minHeight: 120 }} />
          ))}
        </div>
        <div className="skel" style={{ minHeight: 220 }} />
      </div>
    </>
  );
}
