module.exports = (err, req, res, next) => {
  console.error(err);
  if(err && (err.message || err.data || err.response)) {
    res.status(500).json({message: err.message ? err.message : err.data.message })
  }
  res.status(500).json({ message: 'Internal Server Error' });
};