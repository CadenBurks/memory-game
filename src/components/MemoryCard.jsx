function MemoryCard({ imageUrl, name, isHidden, onClick }) {
  return (
    <div className="card-scene" onClick={onClick}>
      <div className={`card-flipper ${isHidden ? "is-flipped" : ""}`}>
        <div className="card-face card-back" />
        <div className="card-face card-front">
          <img src={imageUrl} className="shown-card" alt={name} />
          <div className="card-name">{name}</div>
        </div>
      </div>
    </div>
  );
}

export default MemoryCard;
