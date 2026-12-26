// Support chat with ready answers. It is not AI, and the page says so.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { ANSWERS, answerFor } from '../chatAnswers.js';
import { t } from '../i18n.js';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import Helplines from '../components/Helplines.jsx';

const QUICK = ['I am worried about my blood test', 'Smog makes me tired', 'I am tired of exams', 'I cannot sleep'];

function Answer({ answer }) {
  return (
    <div className={`bubble bot ${answer.urgent ? 'urgent' : ''}`}>
      <p>{t(answer.text)}</p>
      {answer.link && <Link to={answer.link.to}>{t(answer.link.label)}</Link>}
      {answer.urgent && (
        <div className="row">
          {['150', '111', '112'].map((number) => <a key={number} className="button primary" href={`tel:${number}`}>{number}</a>)}
        </div>
      )}
    </div>
  );
}

export default function ChatPage() {
  const { data, error, setError, reload } = useLoad('/chat');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const feed = useRef(null);

  // Show the newest message.
  useEffect(() => { if (feed.current) feed.current.scrollTop = feed.current.scrollHeight; }, [data]);

  if (!data) return error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading />;

  async function run(action) {
    setBusy(true);
    try {
      await action();
      reload();
    } catch (err) {
      setError(err);
    }
    setBusy(false);
  }

  const send = (message) => run(async () => {
    await api.post('/chat', { text: message });
    setText('');
  });

  function clear() {
    if (window.confirm(t('Delete all messages?'))) run(() => api.delete('/chat'));
  }

  return (
    <>
      <h1>{t('Support chat')}</h1>
      <div className="grid chat-layout">
        <section className="card chat">
          <div className="card-head">
            <p className="muted">{t('This is not AI and not a psychologist. The answers are prepared in advance. Only you see this chat.')}</p>
            {data.length > 0 && <button type="button" className="link red" disabled={busy} onClick={clear}>{t('Clear the chat')}</button>}
          </div>
          <div className="feed" ref={feed} role="log" aria-label={t('Messages')} tabIndex="0">
            <Answer answer={ANSWERS.hello} />
            {data.map((message) => (
              <div key={message.id} className="pair">
                <p className="bubble me">{message.text}</p>
                <Answer answer={answerFor(message)} />
              </div>
            ))}
          </div>
          <ErrorMessage error={error} />
          <div className="chips quick">
            {QUICK.map((phrase) => <button key={phrase} type="button" disabled={busy} onClick={() => send(t(phrase))}>{t(phrase)}</button>)}
          </div>
          <form className="add-row chat-form" onSubmit={(event) => { event.preventDefault(); send(text); }}>
            <input aria-label={t('Your message')} placeholder={t('Write how you feel')} value={text} onChange={(event) => setText(event.target.value)} maxLength={1000} required />
            <button className="button primary" disabled={busy}>{t('Send')}</button>
          </form>
        </section>
        <Helplines />
      </div>
    </>
  );
}
