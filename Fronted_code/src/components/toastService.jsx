import { toast } from 'sonner';

const toastService = {
  success: (msg) => {
    toast.success(msg || 'Success', {
      className: 'bg-card text-card-foreground border-border',
    });
  },
  error: (msg) => {
    toast.error(msg || 'Something went wrong', {
      className: 'bg-destructive text-destructive-foreground border-border',
    });
  },
  info: (msg) => {
    toast.info(msg || 'Info', {
      className: 'bg-card text-card-foreground border-border',
    });
  },
  warning: (msg) => {
    toast.warning(msg || 'Warning', {
      className: 'bg-yellow-100 text-yellow-900 border-border',
    });
  },
  promise: (promise, messages) => {
    toast.promise(promise, {
      loading: messages.loading || 'Please wait...',
      success: messages.success || 'Action completed',
      error: messages.error || 'Something went wrong',
      className: 'bg-card text-card-foreground border-border',
    });
  },
};

export default toastService;
