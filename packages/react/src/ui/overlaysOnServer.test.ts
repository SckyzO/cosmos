import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { Chatbot } from '../chat/Chatbot';
import { ConfirmationModal } from './ConfirmationModal';
import { HelpOverlay } from './HelpOverlay';
import { Lightbox } from './Lightbox';
import { Modal } from './Modal';

// What opens over the page is drawn in `<body>`, which a server does not have: an overlay open from
// the first render gives the server nothing, and opens once the page is in the browser.

const close = () => undefined;

describe('an overlay open from the first render, on a server', () => {
  test.each([
    ['Modal', createElement(Modal, { open: true, onClose: close, children: 'Text' })],
    ['Modal.Alert', createElement(Modal.Alert, { open: true, onClose: close, title: 'Delete?' })],
    [
      'ConfirmationModal',
      createElement(ConfirmationModal, { open: true, onClose: close, title: 'Delete?' }),
    ],
    ['HelpOverlay', createElement(HelpOverlay, { defaultOpen: true, children: 'Text' })],
    [
      'Lightbox',
      createElement(Lightbox, {
        open: true,
        onOpenChange: close,
        items: [{ src: '/room.jpg', alt: 'The room' }],
      }),
    ],
    ['Chatbot', createElement(Chatbot, { messages: [], onSend: close })],
    ['Chatbot, open', createElement(Chatbot, { defaultOpen: true, messages: [], onSend: close })],
  ])('%s', (_name, overlay) => {
    expect(renderToString(overlay)).toBe('');
  });
});
