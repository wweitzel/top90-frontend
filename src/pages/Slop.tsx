import {useState} from 'react';

function Slop() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="mt-3">
      <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>
        chee
      </button>
      {revealed && <p className="mt-3 mb-0">DOINK!</p>}
    </div>
  );
}

export default Slop;
