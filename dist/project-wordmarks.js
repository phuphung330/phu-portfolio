const wordmarks = {
  'ielts-lab': ['IELTS', ' Lab'],
  englab: ['Eng', 'Lab'],
  p101: ['P101', ' Lab'],
  meowclass: ['Meow', 'Class'],
  'english-gamfi': ['English', ' Gamfi'],
  speakloop: ['Speak', 'Loop']
};

export function projectWordmarkParts(project) {
  return wordmarks[project.id] ?? [project.title];
}
