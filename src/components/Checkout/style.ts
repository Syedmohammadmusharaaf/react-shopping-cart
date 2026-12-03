import styled from 'styled-components/macro';

export const CheckoutPanel = styled.div<{ isVisible: boolean }>`
  display: ${({ isVisible }) => (isVisible ? 'block' : 'none')};
  box-sizing: border-box;
  height: 100%;
  overflow-y: auto;
  padding: 24px 5% 40px;
  color: #ececec;

  @media screen and (min-width: 640px) {
    padding: 24px 7% 40px;
  }
`;

export const Flow = styled.div`
  max-width: 620px;
  margin: 0 auto;
`;

export const Heading = styled.h2`
  margin: 0 0 8px;
`;

export const Status = styled.div`
  min-height: 24px;
  margin-bottom: 12px;
`;

export const StepHeading = styled.h3`
  margin: 24px 0 16px;

  &:focus {
    outline: 3px solid ${({ theme }) => theme.colors.secondary};
    outline-offset: 3px;
  }
`;

export const Description = styled.p`
  line-height: 1.5;
`;

export const Form = styled.form`
  display: grid;
  gap: 16px;
`;

export const Field = styled.div`
  display: grid;
  gap: 6px;
`;

export const Label = styled.label`
  font-weight: 600;
`;

export const Input = styled.input`
  box-sizing: border-box;
  width: 100%;
  min-height: 42px;
  padding: 8px 10px;
  border: 1px solid #c8c8c8;
  border-radius: 3px;
  font: inherit;
  color: #0c0b10;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.secondary};
    outline-offset: 2px;
  }

  &[aria-invalid='true'] {
    border-color: #ff9a9a;
  }
`;

export const ErrorMessage = styled.div`
  color: #ffd0d0;
  font-size: 0.9rem;
`;

export const Summary = styled.section`
  margin: 20px 0;
  padding: 16px;
  background: rgba(0, 0, 0, 0.2);
`;

export const SummaryHeading = styled.h4`
  margin: 0 0 12px;
`;

export const SummaryList = styled.ul`
  display: grid;
  gap: 8px;
  margin: 0;
  padding-left: 20px;
`;

export const SummaryTotal = styled.p`
  margin: 16px 0 0;
  font-weight: 700;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
`;

export const Button = styled.button`
  min-height: 42px;
  padding: 10px 16px;
  border: 0;
  border-radius: 3px;
  color: #ececec;
  background: #0c0b10;
  cursor: pointer;
  font: inherit;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.secondary};
    outline-offset: 2px;
  }

  &:hover:not(:disabled) {
    background: #000;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const SecondaryButton = styled(Button)`
  border: 1px solid #ececec;
  background: transparent;

  &:hover:not(:disabled) {
    color: #0c0b10;
    background: #ececec;
  }
`;
