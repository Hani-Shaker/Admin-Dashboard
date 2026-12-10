import { AlertCircle } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-red-50 border border-red-200 rounded-xl text-center my-6 dark:bg-red-500/10 dark:border-red-500/30">
      <div className="bg-red-100 p-3 rounded-full mb-4 dark:bg-red-500/20">
        <AlertCircle size={32} className="text-red-600 dark:text-red-400" />
      </div>
      <h2 className="text-lg font-bold text-red-800 mb-2 dark:text-red-300">
        Oops! Something went wrong
      </h2>
      <p className="text-red-600 mb-6 max-w-md dark:text-red-400">{message}</p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-red-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
