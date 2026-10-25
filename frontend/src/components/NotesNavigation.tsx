// css
import '../css/NotesNavigation.css';

//images
import backArrow from '../assets/back-return.svg';


// mock data
type NotebookResponse = {
    data: {
        notebooks: {
            id: string;
            name: string;
            colorHex: string | null;
            deleteTime: string | null;
            userId: string;
        }[];
    };
};

type NoteResponse = {
    data: {
        note: {
            id: string;
            name: string;
            content: string;
            notebookId: string;
            parentId: string | null;
        };
    };
};

const mockNotebooksResponse: NotebookResponse = {
    data: {
        notebooks: [
            {
                id: '550e8400-e29b-41d4-a716-446655440001',
                name: 'Personal',
                colorHex: '#7C3AED',
                deleteTime: null,
                userId: '550e8400-e29b-41d4-a716-446655440000',
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440002',
                name: 'School',
                colorHex: '#2563EB',
                deleteTime: null,
                userId: '550e8400-e29b-41d4-a716-446655440000',
            },
        ],
    },
};

const mockNoteResponses: NoteResponse[] = [
    {
        data: {
            note: {
                id: '550e8400-e29b-41d4-a716-446655440101',
                name: 'Ideas',
                content: 'Ideas and reminders',
                notebookId: '550e8400-e29b-41d4-a716-446655440001',
                parentId: null,
            },
        },
    },
    {
        data: {
            note: {
                id: '550e8400-e29b-41d4-a716-446655440102',
                name: 'Weekly plan',
                content: 'Plan for the week',
                notebookId: '550e8400-e29b-41d4-a716-446655440001',
                parentId: null,
            },
        },
    },
    {
        data: {
            note: {
                id: '550e8400-e29b-41d4-a716-446655440103',
                name: 'Project notes',
                content: 'Notes for the current project',
                notebookId: '550e8400-e29b-41d4-a716-446655440002',
                parentId: null,
            },
        },
    },
];

export default function NotesNavigation() {

    return (
        <div className="notes-nav-wrapper">
            <div className='nav-header'>
                <h2>Notebooks</h2>
                <div className='back-button'>
                    <img src={backArrow} alt="" />
                </div>
            </div>
            <nav className='notes-nav'>
                {mockNotebooksResponse.data.notebooks.map((notebook) => (
                    <section className="notes-nav-item" key={notebook.id}>
                        <h3>{notebook.name}</h3>
                    </section>
                ))}
            </nav>
        </div>
    );
}