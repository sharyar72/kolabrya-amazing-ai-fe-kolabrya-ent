
export  const validatePassword = (passwordState : string) => {
    const hasMinLength = passwordState.length >= 5;
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(passwordState);
    const hasNumber = /\d/.test(passwordState);
    const hasCapitalLetter = /[A-Z]/.test(passwordState);
  
    return hasMinLength && hasSpecialChar && hasNumber && hasCapitalLetter;
  };
  