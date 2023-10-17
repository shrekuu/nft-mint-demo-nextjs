import { toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

const utils = {
  showErrorToast: (message = "Error!") => {
    toast.error(message, {
      position: 'top-right',
      autoClose: 10000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: 'dark',
    });
  },
  showSuccessToast(message = 'Success!') {
    toast.success(message, {
      position: 'top-right',
      autoClose: 10000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: 'dark',
    });
  },
  showInfoToast(message: string) {
    toast.info(message, {
      position: 'top-right',
      autoClose: 10000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: 'dark',
    });
  }
}

export default utils
