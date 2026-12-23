import { ERROR_MESSAGES, SUCCESS_MESSAGES, VALIDATION } from '@payflow/schemas';

export const en = {
  components: {
    home: {
      title: 'Track your payments, stay on top of your budget',
      description:
        'Enter what you bought and over how many months. PayFlow splits it up and shows what to pay next.',
    },
    emptyState: {
      default: {
        title: 'No data available',
        description: 'There is no data to display here.',
      },
    },
    installments: {
      add: {
        pageTitle: 'Add installment',
      },
      edit: {
        pageTitle: 'Edit installment',
      },
      details: {
        back: 'Back to payments',
        leftOf: 'left of {{total}}',
        started: 'Started {{date}}',
        starts: 'Starts {{date}}',
        notFound: {
          title: 'Installment not found',
          description: 'It may have been deleted.',
        },
      },
    },
    paymentsCard: {
      paid: {
        cardTitle: 'Paid',
        empty: {
          title: 'No payments here.',
        },
      },
      unpaid: {
        cardTitle: 'Remaining',
        empty: {
          title: 'No payments here.',
        },
      },
    },
    dashboard: {
      left: 'Left to pay',
      paid: '{{paid}} of {{total}} paid',
      year: 'All payments in {{year}}',
      previousYear: 'Previous year',
      nextYear: 'Next year',
      cards: {
        overdue: 'Overdue',
        month: 'This month',
        unpaid: 'Unpaid',
        paid: 'Paid',
        all: 'All',
      },
      due: {
        title: 'Due now',
        empty: 'Nothing is due this month.',
        overdue: 'Overdue since {{date}}',
        date: 'Due {{date}}',
      },
      almostFinished: {
        title: 'Almost finished',
        seeAll: 'See all ({{count}})',
        finished: '{{count}} finished',
      },
      byLabel: {
        title: 'By label',
        description:
          'Left to pay. An installment with more than one label counts under each of them.',
        note_one: '{{count}} installment, {{percent}}% paid',
        note_other: '{{count}} installments, {{percent}}% paid',
      },
      first: {
        title: 'Add your first installment',
        description:
          'Enter what you bought, the total and the number of months. You will see here what is left and what to pay next.',
      },
    },
    payments: {
      title: 'Payments',
      tabs: {
        all: 'All',
        remaining: 'Unpaid',
        current: 'By month',
        paid: 'Paid',
      },
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
      total: 'Total',
      progress: '{{paid}} of {{total}} paid',
      more_one: '{{count}} more payment',
      more_other: '{{count}} more payments',
      moreSelected_one: '{{count}} more payment, selected',
      moreSelected_other: '{{count}} more payments, selected',
      moreSomeSelected_one: '{{count}} more payment, {{selected}} selected',
      moreSomeSelected_other: '{{count}} more payments, {{selected}} selected',
      fewer: 'Show fewer',
      finished: 'Finished',
      empty: {
        caughtUp: {
          title: 'All caught up',
          description: 'There are no payments in this list.',
        },
        nothingPaid: {
          title: 'No paid payments yet',
          description: 'No payment is marked as paid so far.',
        },
        noMatch: {
          title: 'No matching installments',
          description: 'No installment in this list has the selected labels.',
        },
        noInstallments: {
          title: 'No installments yet',
          description: 'Add your first one to see its payments here.',
        },
      },
    },
    paymentItem: {
      status: {
        overdue: 'Overdue',
        dueNow: 'Due now',
      },
      blocked: 'Mark {{month}} as paid first',
      paidLabel: 'Paid: {{date}}',
    },
    labels: {
      title: 'Labels',
      description:
        'Group your installments, for example Home or Work. One installment can have several labels, or none.',
      loadError: 'The labels could not be loaded.',
      list: {
        title: 'Your labels',
        count_one: '{{count}} label',
        count_other: '{{count}} labels',
        usedBy_one: 'Used by {{count}} installment',
        usedBy_other: 'Used by {{count}} installments',
        notUsed: 'Not used yet',
        empty: 'No labels yet. Create one to group your installments.',
        edit: 'Edit label {{name}}',
        delete: 'Delete label {{name}}',
      },
      noLabel: 'No label',
      manage: 'Manage labels',
      picker: {
        optional: 'optional',
        add: 'Add label',
        search: 'Find or create a label',
        create: 'Create label “{{name}}”',
        remove: 'Remove label {{name}}',
        none: 'No labels yet.',
        empty: 'No labels yet. Type a name to create one.',
        done: 'Done',
      },
      form: {
        new: 'New label',
        edit: 'Edit label',
        name: {
          label: 'Name',
          placeholder: 'For example Home',
        },
        color: 'Colour',
        random: 'Random',
        randomColor: 'Random colour',
        preview: 'Preview',
        sample: 'Label name',
        create: 'Create label',
        save: 'Save changes',
      },
      colors: {
        green: 'Green',
        blue: 'Blue',
        violet: 'Violet',
        pink: 'Pink',
        red: 'Red',
        orange: 'Orange',
        amber: 'Amber',
        slate: 'Slate',
      },
    },
    notFound: {
      title: 'Nothing to see here',
      description: 'This page does not exist or has moved.',
      button: 'Back to home',
    },
  },
  forms: {
    auth: {
      headline: 'Every installment, month by month',
    },
    login: {
      title: 'Log in',
      signupPrompt: "Don't have an account?",
      signupLink: 'Sign up',
      sessionExpired: 'Your session has expired. Please log in again.',
      remember: 'Remember me',
      fields: {
        username: {
          label: 'Username',
          placeholder: 'Enter your username',
        },
        password: {
          label: 'Password',
          placeholder: 'Enter your password',
        },
      },
      errors: {
        form: {
          [ERROR_MESSAGES.AUTH.USERNAME_REQUIRED]: 'Username is required.',
          [ERROR_MESSAGES.AUTH.USERNAME_MIN_LENGTH]:
            'Must be at least 6 characters.',
          [ERROR_MESSAGES.AUTH.USERNAME_MAX_LENGTH]:
            'Must be at most 20 characters.',
          [ERROR_MESSAGES.AUTH.USERNAME_INVALID]:
            'Can only contain lowercase letters and numbers.',

          [ERROR_MESSAGES.AUTH.PASSWORD_REQUIRED]: 'Password is required.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MIN_LENGTH]:
            'Must be at least 8 characters.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MAX_LENGTH]:
            'Must be at most 20 characters.',
          [ERROR_MESSAGES.AUTH.PASSWORD_INVALID]:
            'Must contain at least one letter and one number, cannot contain spaces.',
        },
      },
    },
    signup: {
      title: 'Sign up',
      loginPrompt: 'Already have an account?',
      loginLink: 'Log in',
      fields: {
        username: {
          label: 'Username',
          placeholder: 'Enter your username',
        },
        password: {
          label: 'Password',
          placeholder: 'Enter your password',
        },
        confirmPassword: {
          label: 'Confirm Password',
          placeholder: 'Confirm your password',
        },
      },
      errors: {
        form: {
          [ERROR_MESSAGES.AUTH.USERNAME_REQUIRED]: 'Username is required.',
          [ERROR_MESSAGES.AUTH.USERNAME_MIN_LENGTH]:
            'Must be at least 6 characters.',
          [ERROR_MESSAGES.AUTH.USERNAME_MAX_LENGTH]:
            'Must be at most 20 characters.',
          [ERROR_MESSAGES.AUTH.USERNAME_INVALID]:
            'Can only contain lowercase letters and numbers.',

          [ERROR_MESSAGES.AUTH.PASSWORD_REQUIRED]: 'Password is required.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MIN_LENGTH]:
            'Must be at least 8 characters.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MAX_LENGTH]:
            'Must be at most 20 characters.',
          [ERROR_MESSAGES.AUTH.PASSWORD_INVALID]:
            'Must contain at least one letter and one number, cannot contain spaces.',

          [ERROR_MESSAGES.AUTH.CONFIRM_PASSWORD_REQUIRED]:
            'Confirm password is required.',
          [ERROR_MESSAGES.AUTH.CONFIRM_PASSWORD_MATCH]: 'Passwords must match.',
        },
      },
    },
    installment: {
      wrongSum:
        'Monthly payments add up to {{sum}}, but the total is {{amount}}.',
      locked: 'Paid months and the first date cannot be changed.',
      fields: {
        title: {
          label: 'Title',
          placeholder: 'Enter a title',
        },
        amount: {
          label: 'Total amount',
          placeholder: 'Enter the total amount',
        },
        startDate: {
          label: 'First payment',
          placeholder: 'Select start date',
        },
        monthCount: {
          label: 'Number of months',
          placeholder: 'Enter number of months',
        },
        monthlyPayments: {
          label: 'Monthly payments',
          empty: {
            title: 'Monthly payments will appear once the form is filled.',
          },
          date: {
            label: 'Payment {{number}}, date',
          },
          amount: {
            label: 'Payment {{number}}, amount',
            placeholder: 'Enter amount',
          },
        },
      },
      errors: {
        form: {
          [ERROR_MESSAGES.INSTALLMENT.TITLE_REQUIRED]: 'Title is required.',
          [ERROR_MESSAGES.INSTALLMENT.TITLE_STRING]: 'Title must be a string.',
          [ERROR_MESSAGES.INSTALLMENT.TITLE_MIN_LENGTH]:
            `Must be at least ${VALIDATION.INSTALLMENT.TITLE_MIN_LENGTH} characters.`,
          [ERROR_MESSAGES.INSTALLMENT.TITLE_MAX_LENGTH]:
            `Must be at most ${VALIDATION.INSTALLMENT.TITLE_MAX_LENGTH} characters.`,

          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_REQUIRED]: 'Amount is required.',
          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_NUMBER]:
            'Amount must be a number.',
          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_POSITIVE]:
            `Amount must be positive.`,
          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_DECIMALS]:
            'Amount can have at most 2 decimals.',

          [ERROR_MESSAGES.INSTALLMENT.START_DATE_REQUIRED]:
            'Start date is required.',
          [ERROR_MESSAGES.INSTALLMENT.START_DATE_STRING]:
            'Start date must be a string.',
          [ERROR_MESSAGES.INSTALLMENT.START_DATE_INVALID]:
            'Start date is not valid.',

          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_REQUIRED]:
            'Month count is required.',
          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_NUMBER]:
            'Month count must be a number.',
          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_MIN]:
            'At least {{count}} month(s) required.',
          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_INTEGER]:
            'Number of months must be a whole number.',

          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_REQUIRED]:
            'Monthly payments are required.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_ARRAY]:
            'Monthly payments must be an array.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_COUNT_MISMATCH]:
            'Number of monthly payments must equal month count.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_TOTAL_MISMATCH]:
            'Sum of monthly payments ({{sum}}) must equal total amount ({{amount}}).',

          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_DATE_REQUIRED]:
            'Payment date is required.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_DATE_STRING]:
            'Payment date must be a string.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_DATE_INVALID]:
            'Payment date is not valid.',

          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_REQUIRED]:
            'Payment amount is required.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_NUMBER]:
            'Payment amount must be a number.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_POSITIVE]:
            `Payment amount must be greater than ${VALIDATION.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_MIN}.`,
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_DECIMALS]:
            'Payment amount can have at most 2 decimals.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_INVALID]:
            'Payment details are invalid.',
        },
      },
    },
  },
  nav: {
    main: 'Main',
    home: 'PayFlow, home',
    dashboard: 'Dashboard',
    payments: 'Payments',
    add: 'Add',
    addInstallment: 'Add installment',
    account: 'Account',
    menu: 'Menu',
    login: 'Log in',
    signup: 'Sign up',
  },
  accountMenu: {
    language: 'Language',
    currency: 'Currency',
    theme: 'Theme',
    themes: {
      auto: 'Auto',
      light: 'Light',
      dark: 'Dark',
    },
    logout: 'Log out',
    logoutAll: 'Log out on all devices',
    deleteAccount: 'Delete account',
    close: 'Close',
  },
  buttons: {
    login: {
      label: 'Log in',
    },
    signup: {
      label: 'Create account',
    },
    getStarted: {
      label: 'Get started',
    },
    otherProjects: {
      label: 'View other projects',
    },
    installment: {
      add: {
        label: 'Add',
      },
      save: {
        label: 'Save',
      },
      cancel: {
        label: 'Cancel',
      },
      edit: {
        label: 'Edit',
      },
      delete: {
        label: 'Delete',
      },
    },
    markPaid: {
      label: 'Mark as paid',
      tooltip: 'Select payments to mark as paid',
    },
    markUnpaid: {
      label: 'Mark as unpaid',
      tooltip: 'Select payments to mark as unpaid',
    },
    selectAll: {
      label: 'Select all',
      clear: 'Clear',
      tooltip: 'Select all payments',
    },
  },
  tooltips: {
    monthSelector: 'Select the month and year to view payments.',
  },
  notifications: {
    api: {
      label: {
        add: {
          success: 'Label created.',
        },
        edit: {
          success: 'Label saved.',
        },
        save: {
          error: 'The label could not be saved.',
        },
        delete: {
          success: 'Label deleted.',
          error: 'The label could not be deleted.',
        },
      },
      currency: {
        success: 'Currency changed to {{currency}}.',
        error: 'The currency could not be changed.',
      },
      undo: {
        label: 'Undo',
        success: 'Undone.',
      },
      markPaid: {
        success_one: '{{count}} payment marked as paid.',
        success_other: '{{count}} payments marked as paid.',
        error: 'The payments could not be marked as paid.',
      },
      markUnpaid: {
        success_one: '{{count}} payment marked as unpaid.',
        success_other: '{{count}} payments marked as unpaid.',
        error: 'The payments could not be marked as unpaid.',
      },
      installment: {
        add: {
          success: 'Installment added.',
          error: 'The installment could not be added.',
        },
        edit: {
          success: 'Installment saved.',
          error: 'The installment could not be saved.',
        },
        delete: {
          success: 'Installment deleted.',
          error: 'The installment could not be deleted.',
        },
      },
    },
  },
  modals: {
    label: {
      delete: {
        title: 'Delete label {{name}}?',
        used_one:
          'It is used by {{count}} installment. That installment keeps everything else, only this label is removed from it.',
        used_other:
          'It is used by {{count}} installments. They keep everything else, only this label is removed from them.',
        notUsed: 'No installment uses it.',
      },
    },
    currency: {
      title: 'Change currency to {{currency}}?',
      message:
        'Only the sign changes, amounts are not converted: {{from}} will show as {{to}}.',
      cancel: 'Cancel',
      confirm: 'Change',
    },
    installment: {
      delete: {
        title: 'Delete {{title}}?',
        message:
          'This removes it with all its monthly payments. It cannot be undone.',
        cancel: 'Cancel',
        confirm: 'Delete',
      },
    },
    auth: {
      delete: {
        title: 'Delete account?',
        message:
          'This removes your account and every installment in it. It cannot be undone.',
        cancel: 'Cancel',
        confirm: 'Delete',
      },
    },
  },
  apiErrorMessages: {
    [ERROR_MESSAGES.AUTH.USERNAME_REQUIRED]: 'Username is required.',
    [ERROR_MESSAGES.AUTH.USERNAME_MIN_LENGTH]:
      'Username must be at least 6 characters.',
    [ERROR_MESSAGES.AUTH.USERNAME_MAX_LENGTH]:
      'Username must be at most 20 characters.',
    [ERROR_MESSAGES.AUTH.USERNAME_INVALID]:
      'Username can only contain lowercase letters and numbers.',
    [ERROR_MESSAGES.AUTH.USERNAME_EXISTS]: 'Username already exists.',

    [ERROR_MESSAGES.AUTH.PASSWORD_REQUIRED]: 'Password is required.',
    [ERROR_MESSAGES.AUTH.PASSWORD_MIN_LENGTH]:
      'Password must be at least 8 characters.',
    [ERROR_MESSAGES.AUTH.PASSWORD_MAX_LENGTH]:
      'Password must be at most 20 characters.',
    [ERROR_MESSAGES.AUTH.PASSWORD_INVALID]:
      'Password must contain at least one letter and one number, cannot contain spaces.',
    [ERROR_MESSAGES.AUTH.PASSWORD_INCORRECT]: 'Incorrect password.',
    [ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS]:
      'Incorrect username or password.',

    [ERROR_MESSAGES.AUTH.TOKEN_NOT_PROVIDED]:
      'Authentication token not provided.',
    [ERROR_MESSAGES.AUTH.TOKEN_INVALID]: 'Invalid authentication token.',
    [ERROR_MESSAGES.AUTH.REFRESH_TOKEN_INVALID]:
      'Your session has expired. Please log in again.',
    [ERROR_MESSAGES.AUTH.CURRENCY_INVALID]: 'This currency is not supported.',
    [ERROR_MESSAGES.AUTH.REMEMBER_INVALID]: '"Remember me" must be on or off.',

    [ERROR_MESSAGES.AUTH.USER_NOT_FOUND]: 'User not found.',

    [ERROR_MESSAGES.TOO_MANY_REQUESTS]:
      'Too many attempts. Please try again in a few minutes.',
    [ERROR_MESSAGES.ORIGIN_NOT_ALLOWED]:
      'This request came from a site that is not allowed.',

    [ERROR_MESSAGES.INSTALLMENT.UPDATE_PAYMENTS_ARRAY]:
      'Select at least one payment.',
    [ERROR_MESSAGES.INSTALLMENT.PAID_REQUIRED]: 'Paid status is required.',
    [ERROR_MESSAGES.INSTALLMENT.PAID_BOOLEAN]:
      'Paid status must be true or false.',
    [ERROR_MESSAGES.INSTALLMENT.PAYMENT_ITEM_INVALID]:
      'A selected payment is invalid.',
    [ERROR_MESSAGES.INSTALLMENT.PAYMENT_NOT_FOUND]:
      'Some selected payments no longer exist. Reload the page and try again.',
    [ERROR_MESSAGES.INSTALLMENT.PAYMENTS_NOT_IN_ORDER]:
      'Payments are marked as paid or unpaid in order, month by month.',
    [ERROR_MESSAGES.INSTALLMENT.PAID_PAYMENT_LOCKED]:
      'Paid payments cannot be changed.',
    [ERROR_MESSAGES.INSTALLMENT.INSTALLMENT_CHANGED]:
      'This installment was changed elsewhere. Reload the page and try again.',

    [ERROR_MESSAGES.LABEL.LABEL_NAME_REQUIRED]: 'Enter a name.',
    [ERROR_MESSAGES.LABEL.LABEL_NAME_MAX_LENGTH]:
      `Use at most ${VALIDATION.LABEL.NAME_MAX_LENGTH} characters.`,
    [ERROR_MESSAGES.LABEL.LABEL_EXISTS]:
      'A label with this name already exists.',
    [ERROR_MESSAGES.LABEL.LABEL_NOT_FOUND]:
      'This label no longer exists. Reload the page and try again.',

    [ERROR_MESSAGES.UNKNOWN]:
      'An unknown error occurred. Please try again later.',
  },
  apiSuccessMessages: {
    [SUCCESS_MESSAGES.AUTH.USER_DELETED]: 'User has been deleted successfully.',

    [SUCCESS_MESSAGES.COMMON]: 'Operation completed successfully.',
  },
};
