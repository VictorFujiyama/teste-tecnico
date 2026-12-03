// Tipos que os componentes fornecidos usam sem importar (no projeto original eram
// globais) e que não vieram no material.
interface IFormProps {
    id?: number;
    name: string;
    description: string;
}

interface ICardAccountProps {
    id: number;
    name: string;
    description: string;
    selectedId: number | null;
    handleEditAccount: (id: number, name: string, description: string) => void;
    editModal?: (id: number, name: string, description: string) => void;
    handleDeleteAccount?: (id: number) => void;
}
