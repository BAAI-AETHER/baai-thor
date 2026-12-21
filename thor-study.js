// Only the inline experiments share this playback policy. The hero and paper
// video use their original browser autoplay settings.
const experiments = document.querySelectorAll('.study-video, video[data-trial]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target: video, isIntersecting} of entries) {
      if (!isIntersecting) {
        video.pause();
        continue;
      }
      if (video.error) video.load();
      video.play().catch(error => {
        if (error.name !== 'AbortError') video.controls = true;
      });
    }
  }, {rootMargin: '150px 0px'});

  for (const video of experiments) {
    if (video.hasAttribute('data-trial')) video.controls = false;
    observer.observe(video);
  }
} else {
  experiments.forEach(video => { video.autoplay = true; });
}
