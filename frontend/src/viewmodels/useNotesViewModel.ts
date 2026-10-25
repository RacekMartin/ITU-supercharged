import { useState, useEffect } from "react";

export default function useNotesViewModel() {

    const [preview, setPreview] = useState(true);
    const [notesContent, setNotesContent] = useState('');



    return {
        preview,
        setPreview,
        notesContent,
        setNotesContent,
    };
}