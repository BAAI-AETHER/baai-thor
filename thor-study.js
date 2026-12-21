// Start the comparison clips on approach, without competing with the opening film.
const studyVideos = document.querySelectorAll('.study-video');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target: video, isIntersecting} of entries) {
      if (isIntersecting) {
        video.play().catch(() => {
          // Native controls remain available when autoplay is blocked.
        });
      } else if (!video.paused) {
        video.pause();
      }
    }
  }, {rootMargin: '100px 0px'});
  studyVideos.forEach(video => observer.observe(video));
} else {
  studyVideos.forEach(video => { video.autoplay = true; });
}
