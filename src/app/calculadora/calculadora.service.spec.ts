import { CalculadoraService } from './calculadora.service';

describe('CalculadoraService', () => {
  it('applies multiplication precedence in chained operations', () => {
    const calculator = new CalculadoraService();

    calculator.inputDigit('5');
    calculator.chooseOperator('+');
    calculator.inputDigit('3');
    calculator.chooseOperator('×');
    calculator.inputDigit('2');
    calculator.calculate();

    expect(calculator.display()).toBe('11');
  });

  it('reports division by zero and recovers when a digit is entered', () => {
    const calculator = new CalculadoraService();

    calculator.inputDigit('8');
    calculator.chooseOperator('÷');
    calculator.inputDigit('0');
    calculator.calculate();

    expect(calculator.display()).toBe('No se puede dividir entre 0');

    calculator.inputDigit('7');

    expect(calculator.display()).toBe('7');
    expect(calculator.error()).toBeNull();
  });

  it('keeps decimal arithmetic readable', () => {
    const calculator = new CalculadoraService();

    calculator.inputDigit('0');
    calculator.inputDecimal();
    calculator.inputDigit('1');
    calculator.chooseOperator('+');
    calculator.inputDigit('0');
    calculator.inputDecimal();
    calculator.inputDigit('2');
    calculator.calculate();

    expect(calculator.display()).toBe('0.3');
  });
});
