import { useState, type FormEvent } from 'react';

type CreateItemDialogProps = {
    itemType: 'notebook' | 'note';
    onClose: () => void;
    onCreate: (name: string) => void;
};

export default function CreateItemDialog({ itemType, onClose, onCreate }: CreateItemDialogProps) {
    const [name, setName] = useState('');
    const isNote = itemType === 'note';
    const itemLabel = isNote ? 'note' : 'notebook';

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onCreate(name.trim());
        onClose();
    };

    return (
        <div className="dialog-overlay">
            <section
                className="dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-item-title"
            >
                <h2 id="create-item-title">Create a new {itemLabel}</h2>
                <form className="dialog-form" onSubmit={handleSubmit}>
                    <label>
                        {isNote ? 'Note name' : 'Notebook name'}
                        <input
                            autoFocus
                            required
                            pattern=".*\S.*"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder={`Enter a ${itemLabel} name`}
                        />
                    </label>
                    <div className="dialog-actions">
                        <button type="button" onClick={onClose}>Cancel</button>
                        <button type="submit">Create {itemLabel}</button>
                    </div>
                </form>
            </section>
        </div>
    );
}
