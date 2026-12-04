import { toast } from 'react-toastify';

interface ICallToastifyProps {
  message: string;
  status: 'success' | 'error';
}

// Os componentes fornecidos importam este arquivo, que não veio no material.
export function callToastify({ message, status }: ICallToastifyProps) {
  toast[status](message);
}
