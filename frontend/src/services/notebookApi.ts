import { ApiError } from '../errors/errors';

const baseUrl = 'http://localhost:3000/notebook';

export type Notebook = {
    id: string;
    name: string;
    colorHex: string | null;
    deleteTime: string | null;
    userId: string;
};

type NotebooksResponse = {
    data: {
        notebooks: Notebook[];
    };
};

type NotebookResponse = {
    data: {
        notebook: Notebook;
    };
};

async function getActiveNotebooks(userId: string): Promise<Notebook[]> {
    const response = await fetch(`${baseUrl}/${encodeURIComponent(userId)}/active`);
    if (!response.ok) {
        throw new ApiError('Unable to load notebooks.', response.status);
    }

    const result = await response.json() as NotebooksResponse;
    return result.data.notebooks;
}

async function createNotebook(name: string, userId: string): Promise<Notebook> {
    const response = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, colorHex: null, userId }),
    });

    if (!response.ok) {
        throw new ApiError('Unable to create notebook.', response.status);
    }

    const result = await response.json() as NotebookResponse;
    return result.data.notebook;
}

export default { getActiveNotebooks, createNotebook };
