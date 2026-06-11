const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src/data/placement_knowledge_base.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

data.aptitude_quiz_questions = [
  { question: 'A train 120 meters long is running with a speed of 60 km/hr. In what time will it pass a boy who is running at 6 km/hr in the direction opposite to that in which the train is going?', options: ['6.54 sec', '44.32 sec', '55 sec', '30.2 sec'], answer: '6.54 sec', explanation: 'Relative speed = (60 + 6) km/hr = 66 km/hr = 66 * 5/18 m/sec = 55/3 m/sec. Time taken = Distance / Relative speed = 120 / (55/3) = 6.54 sec.' },
  { question: 'Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?', options: ['(1/3)', '(1/8)', '(2/8)', '(1/16)'], answer: '(1/8)', explanation: 'This is a simple division series; each number is one-half of the previous number.' },
  { question: 'A sum of money at simple interest amounts to Rs. 815 in 3 years and to Rs. 854 in 4 years. The sum is:', options: ['Rs. 650', 'Rs. 690', 'Rs. 698', 'Rs. 700'], answer: 'Rs. 698', explanation: 'SI for 1 year = 854 - 815 = 39. SI for 3 years = 39 * 3 = 117. Principal = 815 - 117 = Rs. 698.' },
  { question: 'Three unbiased coins are tossed. What is the probability of getting at most two heads?', options: ['3/4', '1/4', '3/8', '7/8'], answer: '7/8', explanation: 'Sample space size = 8. Outcomes with at most 2 heads = all except HHH (7 outcomes). Probability = 7/8.' },
  { question: 'In a certain code, MONKEY is written as XDJMNL. How is TIGER written in that code?', options: ['QDFHS', 'SDFHS', 'SHFDQ', 'UJHFS'], answer: 'QDFHS', explanation: 'The letters of the word are written in reverse order and then each letter is moved one step backward.' }
];

data.communication_quiz_questions = [
  { question: 'Which of the following is the most appropriate way to answer "Tell me about yourself"?', options: ['Summarize your life story from childhood', 'List your hobbies and family background', 'Highlight your relevant skills, recent experience, and why you are fit for the role', 'Explain what you do not like about your current job'], answer: 'Highlight your relevant skills, recent experience, and why you are fit for the role', explanation: 'The interviewer wants a professional summary of your skills and experiences that are relevant to the position.' },
  { question: 'What does the "S" in the STAR method for behavioral interviews stand for?', options: ['Story', 'Situation', 'Symptom', 'Solution'], answer: 'Situation', explanation: 'STAR stands for Situation, Task, Action, Result.' },
  { question: 'During a Group Discussion (GD), what is the best way to handle a disagreement?', options: ['Raise your voice to be heard', 'Acknowledge their point respectfully, then state your perspective with logic', 'Ignore the person and talk to someone else', 'Tell them they are completely wrong'], answer: 'Acknowledge their point respectfully, then state your perspective with logic', explanation: 'Constructive disagreement shows maturity, active listening, and strong interpersonal skills.' },
  { question: 'When an interviewer asks "What is your greatest weakness?", what is the best approach?', options: ['Say you work too hard or are a perfectionist', 'State a genuine weakness and explain the actionable steps you are taking to improve it', 'Say you do not have any weaknesses', 'List multiple serious flaws'], answer: 'State a genuine weakness and explain the actionable steps you are taking to improve it', explanation: 'This shows self-awareness and a proactive attitude towards self-improvement.' },
  { question: 'Why is active listening important during a technical interview?', options: ['It allows you to rest your voice', 'It helps you memorize the interviewer words', 'It ensures you fully understand constraints, hints, and requirements before solving', 'It proves you are obedient'], answer: 'It ensures you fully understand constraints, hints, and requirements before solving', explanation: 'Interviewers often drop hints or state edge cases. Active listening ensures you do not miss them.' }
];

fs.writeFileSync(file, JSON.stringify(data, null, 2));
console.log('Knowledge base updated!');
