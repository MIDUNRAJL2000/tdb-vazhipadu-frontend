type LoadingMessageProps = {
  message: string
}

function LoadingMessage({ message }: LoadingMessageProps) {
  return (
    <p role="status" className="text-stone-700">
      {message}
    </p>
  )
}

export default LoadingMessage
