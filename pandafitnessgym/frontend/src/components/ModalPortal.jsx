import { createPortal } from 'react-dom';

export default function ModalPortal({ children }) {
  if (typeof document === 'undefined') return null;
  const target = document.querySelector('.admin-panel-root') || document.body;
  return createPortal(children, target);
}
