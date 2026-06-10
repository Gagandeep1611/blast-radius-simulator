type ErrorProps = {
  message: string;
};

/**
 * Displays an error message to the user.
 */
const Error = ({
  message,
}: ErrorProps) => {
  return (
    <p className="text-red-600">
      {message}
    </p>
  );
};

export default Error;