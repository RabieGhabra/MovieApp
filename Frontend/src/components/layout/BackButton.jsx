import { useNavigate } from 'react-router-dom';
import '../../assets/css/components/BackButton.css';

function BackButton({ label = '← Back', to }) {
    const navigate = useNavigate();

    return (
        <button
            type="button"
            className="back-button"
            onClick={() => navigate(to ?? -1)}
        >
            {label}
        </button>
    );
}

export default BackButton;
