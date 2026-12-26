// Ready answers of the support chat. The server finds the topic, this file has the text.
// "link" is a page of the app that can help.
export const ANSWERS = {
  danger: { text: 'Thank you for telling me this. It sounds very hard, and you should not be alone with it. I am only a program with ready answers, so please talk to a real person right now: call 150 or 111. If you are in danger, call 112. If you can, go to someone you trust and stay near them.', urgent: true },
  violence: { text: 'I am sorry this is happening. It is not your fault, and nobody has the right to hurt you. Please call 111, it is free and works day and night. If you are in danger now, call 112.', urgent: true },
  tests: { text: 'Waiting for results or seeing a number outside the range can be scary. One number is not a diagnosis. Write down your questions and show the results to a doctor.', link: { to: '/doctor', label: 'Plan a visit' } },
  air: { text: 'Smog can really spoil the mood and the energy. Check when the air is clean today and open the windows at that time.', link: { to: '/air', label: 'See the cleanest hours' } },
  study: { text: 'Study can take all your strength. Try one small task for 10 minutes, and then a real break without the phone. You do not have to finish everything today.', link: { to: '/calm', label: 'Take a short break' } },
  sleep: { text: 'Bad sleep makes everything harder. Tonight try to put the phone away 30 minutes earlier and breathe slowly. If it lasts for weeks, talk to a doctor.', link: { to: '/calm', label: 'Open calm sounds' } },
  lonely: { text: 'Feeling alone hurts, and many people feel it. Maybe send one short message today to someone you miss. If there is nobody to write to, the people at 150 will listen.', link: { to: '/go', label: 'Find a walk or a tour' } },
  anxious: { text: 'Worry can feel very strong in the body. Let us slow down: put your feet on the floor, look around and name five things you see. Then try three minutes of slow breathing.', link: { to: '/calm', label: 'Start breathing' } },
  tired: { text: 'It is okay to be tired. Your body asks for rest, and rest is not laziness. If you feel this way for a long time, write it down and tell a doctor.', link: { to: '/mood', label: 'Write it in the calendar' } },
  sad: { text: 'I am sorry today is hard. You do not need to fix the feeling at once. What happened? You can write it here or in your calendar.', link: { to: '/mood', label: 'Open the calendar' } },
  thanks: { text: 'You are welcome. Take care of yourself today.' },
  hello: { text: 'Hello! How are you today? You can write about study, sleep, smog, tests or worries.' },
};

// When no key word was found, one of these is used.
const OTHER = [
  { text: 'Thank you for sharing. What is the hardest part of it for you right now?' },
  { text: 'I hear you. Writing thoughts down can make them lighter. Do you want to add something?' },
  { text: 'I may not understand everything, because my answers are prepared in advance. You can write about study, sleep, smog, tests or worries, or call 150 to talk to a person.' },
];

export const answerFor = (message) => ANSWERS[message.topic] ?? OTHER[message.id % OTHER.length];
