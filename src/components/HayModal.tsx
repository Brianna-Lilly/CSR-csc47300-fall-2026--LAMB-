
interface HayModalProps {
    buildingName: string;
    onClose: () => void;
  }
  
  function HayModal({ buildingName, onClose }: HayModalProps) {
    return (
      <div className="feature-view">
        <div className="feature-content">
  
          <button
            className="close-button"
            onClick={onClose}
          />
  
          <h2>{buildingName} Hay</h2>
  
          <div id="feature-description">
          { /*add anything here for hay popup */}
            <p> 
              This is not where sheeps usually travel...
            </p>
            <p> 
              Maybe try one of the barns?
            </p>
            <p>
              Have a nice hay!
            </p>
          </div>
  
        </div>
      </div>
    );
  }
  
  export default HayModal;
  