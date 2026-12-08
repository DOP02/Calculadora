import { Component, inject } from '@angular/core';
import {
  CalculatorDigit,
  CalculatorOperator,
  CalculadoraService,
} from './calculadora.service';

type CalculatorKey =
  | CalculatorDigit
  | CalculatorOperator
  | 'decimal'
  | 'clear'
  | 'backspace'
  | 'equals';

function isCalculatorDigit(key: CalculatorKey): key is CalculatorDigit {
  return key.length === 1 && key >= '0' && key <= '9';
}

@Component({
  selector: 'app-calculadora',
  styleUrl: './calculadora.css',
  templateUrl: './calculadora.html',
})
export class Calculadora {
  readonly calculator = inject(CalculadoraService);

  press(key: CalculatorKey): void {
    if (isCalculatorDigit(key)) {
      this.calculator.inputDigit(key);
      return;
    }

    switch (key) {
      case '+':
      case '-':
      case '×':
      case '÷':
        this.calculator.chooseOperator(key);
        break;
      case 'decimal':
        this.calculator.inputDecimal();
        break;
      case 'clear':
        this.calculator.clear();
        break;
      case 'backspace':
        this.calculator.backspace();
        break;
      case 'equals':
        this.calculator.calculate();
        break;
    }
  }
}
