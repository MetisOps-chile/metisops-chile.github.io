(() => {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/pulse/sw.js', {scope:'/pulse/'}).catch(() => {});
})();