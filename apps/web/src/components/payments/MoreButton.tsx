import { useTranslation } from 'react-i18next';

import { UnstyledButton } from '@mantine/core';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';

import classes from './Payments.module.css';

interface MoreButtonProps {
  /** Of the installment, for screen readers. */
  title: string;
  isOpen: boolean;
  /** How many payments a closed card hides, and how many of them are selected. */
  hidden: number;
  hiddenSelected: number;
  onClick: () => void;
}

/** Opens and closes a card; a closed one says what is selected inside it. */
const MoreButton = ({
  title,
  isOpen,
  hidden,
  hiddenSelected,
  onClick,
}: MoreButtonProps) => {
  const { t } = useTranslation();

  const closedText =
    hiddenSelected === 0
      ? 'more'
      : hiddenSelected === hidden
        ? 'moreSelected'
        : 'moreSomeSelected';
  const text = isOpen
    ? t('components.payments.fewer')
    : t(`components.payments.${closedText}`, {
        count: hidden,
        selected: hiddenSelected,
      });
  const Icon = isOpen ? IconChevronUp : IconChevronDown;

  return (
    <UnstyledButton
      className={classes.more}
      data-selected={(!isOpen && hiddenSelected > 0) || undefined}
      aria-expanded={isOpen}
      aria-label={`${text}: ${title}`}
      onClick={onClick}
    >
      {text}
      <Icon size={18} aria-hidden />
    </UnstyledButton>
  );
};

export default MoreButton;
