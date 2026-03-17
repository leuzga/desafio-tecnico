import { TOOLTIP_TEXT } from '../../constants/transaction.constants'
import './AccountTooltip.css'

interface AccountTooltipProps {
  /** The account number to display as the trigger text */
  accountOrigin: string
  /** The account number shown in the hover tooltip */
  accountDestination: string
}

/**
 * Displays an account number with a CSS-only hover tooltip
 * showing the destination account.
 * No JS state required — pure CSS :hover interaction.
 */
export function AccountTooltip({ accountOrigin, accountDestination }: AccountTooltipProps) {
  return (
    <span className="account-tooltip-wrapper">
      <span className="account-tooltip-trigger">{accountOrigin}</span>
      <span className="account-tooltip-box">
        <span className="account-tooltip-label">{TOOLTIP_TEXT.DESTINATION_LABEL}</span>
        {accountDestination}
      </span>
    </span>
  )
}
