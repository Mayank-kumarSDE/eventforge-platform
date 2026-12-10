export const pingController = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Pong!',
  });
};
