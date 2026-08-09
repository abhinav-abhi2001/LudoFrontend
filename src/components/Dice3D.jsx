import React from 'react';
import './Dice3D.css';

export default function Dice3D({ value, isRolling, disabled, onClick, color = 'red' }) {
  // Map value (1-6) to cube rotation
  const getTransform = () => {
    if (isRolling) return 'rotateX(720deg) rotateY(1080deg) rotateZ(360deg)';
    switch (value) {
      case 1: return 'rotateX(0deg) rotateY(0deg)';
      case 2: return 'rotateX(-90deg) rotateY(0deg)';
      case 3: return 'rotateX(0deg) rotateY(-90deg)';
      case 4: return 'rotateX(0deg) rotateY(90deg)';
      case 5: return 'rotateX(90deg) rotateY(0deg)';
      case 6: return 'rotateX(180deg) rotateY(0deg)';
      default: return 'rotateX(0deg) rotateY(0deg)';
    }
  };

  return (
    <div 
      className={`dice-container ${disabled ? 'disabled' : 'clickable'} ${color}`}
      onClick={!disabled && !isRolling ? onClick : undefined}
      title={disabled ? 'Wait for turn' : 'Click to Roll Dice!'}
    >
      <div 
        className={`dice-cube ${isRolling ? 'rolling' : ''}`}
        style={{ transform: getTransform() }}
      >
        {/* Face 1 */}
        <div className="dice-face face-1">
          <span className="dot center"></span>
        </div>
        {/* Face 2 */}
        <div className="dice-face face-2">
          <span className="dot top-left"></span>
          <span className="dot bottom-right"></span>
        </div>
        {/* Face 3 */}
        <div className="dice-face face-3">
          <span className="dot top-left"></span>
          <span className="dot center"></span>
          <span className="dot bottom-right"></span>
        </div>
        {/* Face 4 */}
        <div className="dice-face face-4">
          <span className="dot top-left"></span>
          <span className="dot top-right"></span>
          <span className="dot bottom-left"></span>
          <span className="dot bottom-right"></span>
        </div>
        {/* Face 5 */}
        <div className="dice-face face-5">
          <span className="dot top-left"></span>
          <span className="dot top-right"></span>
          <span className="dot center"></span>
          <span className="dot bottom-left"></span>
          <span className="dot bottom-right"></span>
        </div>
        {/* Face 6 */}
        <div className="dice-face face-6">
          <span className="dot top-left"></span>
          <span className="dot top-right"></span>
          <span className="dot mid-left"></span>
          <span className="dot mid-right"></span>
          <span className="dot bottom-left"></span>
          <span className="dot bottom-right"></span>
        </div>
      </div>
    </div>
  );
}
