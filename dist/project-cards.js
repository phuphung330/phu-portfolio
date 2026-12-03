export function setupProjectCards() {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < .12) continue;
      observer.unobserve(entry.target);
      entry.target.classList.remove('card-waiting');
    }
  }, { threshold: .12 });

  for (const card of document.querySelectorAll('.project-card')) {
    if (card.getBoundingClientRect().top < innerHeight) continue;
    card.classList.add('card-waiting');
    observer.observe(card);
  }
}
