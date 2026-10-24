import { useEffect } from 'react';
import '../css/ErrorPopup.css';


type ErrorPopupProps = {
    errorMsg: string
}

const CLOSE_ERROR_TIME_SEC = 3000;


export default function ErrorPopup({ errorMsg }: ErrorPopupProps) {
    useEffect(() => {
        const popup = document.getElementById('error');
        if (!popup) {
            return;
        }
        popup.style.display = 'block';

        // after every re-render wait for CLOSE_ERROR_TIME_SEC and then clsoe
        // the error popup automatically
        setTimeout(() => {
            onClose();
        }, CLOSE_ERROR_TIME_SEC);
    });

    const onClose = () => {
        const popup = document.getElementById('error');
        if (!popup) {
            return;
        }
        popup.style.display = 'none';
    }

    return (
        <div id='error' className="error-popup">
            <div className='error-content-wrapper'>
                <button className='error-close-button'
                    type='button'
                    onClick={onClose}
                >
                    X
                </button>
                <h3>Oops, something went wrong!</h3>
                <p>{errorMsg}</p>
            </div>
        </div>
    )
}