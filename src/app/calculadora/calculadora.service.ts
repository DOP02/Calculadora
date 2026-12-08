import { computed, Injectable, signal } from '@angular/core';

export type CalculatorOperator = '+' | '-' | '×' | '÷';
export type CalculatorDigit =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9';

class DivisionByZeroError extends Error {}

@Injectable({ providedIn: 'root' })
export class CalculadoraService {
  private readonly current = signal('0');
  private readonly expressionState = signal('');
  private readonly errorState = signal<string | null>(null);
  private awaitingOperand = false;
  private hasResult = false;

  readonly currentValue = this.current.asReadonly();
  readonly expression = this.expressionState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly display = computed(() => this.errorState() ?? this.current());

  inputDigit(digit: CalculatorDigit): void {
    if (this.errorState() || this.hasResult) {
      this.resetForNewInput(digit);
      return;
    }

    if (this.awaitingOperand || this.current() === '0') {
      this.current.set(digit);
    } else {
      this.current.update((value) => value + digit);
    }
    this.awaitingOperand = false;
  }

  inputDecimal(): void {
    if (this.errorState() || this.hasResult) {
      this.expressionState.set('');
      this.current.set('0.');
      this.errorState.set(null);
      this.hasResult = false;
      this.awaitingOperand = false;
      return;
    }

    if (this.awaitingOperand) {
      this.current.set('0.');
      this.awaitingOperand = false;
    } else if (!this.current().includes('.')) {
      this.current.update((value) => value + '.');
    }
  }

  chooseOperator(operator: CalculatorOperator): void {
    if (this.errorState()) {
      return;
    }

    if (this.awaitingOperand) {
      this.expressionState.update((value) => value.slice(0, -3) + `${operator} `);
    } else {
      this.expressionState.update((value) => `${value}${this.current()} ${operator} `);
    }
    this.awaitingOperand = true;
    this.hasResult = false;
  }

  calculate(): void {
    if (this.errorState() || !this.expressionState()) {
      return;
    }

    const fullExpression = `${this.expressionState()}${this.current()}`;
    try {
      const result = this.evaluate(fullExpression);
      if (!Number.isFinite(result)) {
        this.errorState.set('El resultado está fuera de rango');
        return;
      }

      this.current.set(this.formatResult(result));
      this.expressionState.set('');
      this.awaitingOperand = false;
      this.hasResult = true;
    } catch (error) {
      if (error instanceof DivisionByZeroError) {
        this.errorState.set('No se puede dividir entre 0');
        return;
      }
      throw error;
    }
  }

  backspace(): void {
    if (this.errorState()) {
      this.clear();
      return;
    }

    if (this.awaitingOperand) {
      this.current.set('0');
      this.awaitingOperand = false;
      return;
    }

    this.hasResult = false;
    const shortened = this.current().slice(0, -1);
    this.current.set(shortened === '' || shortened === '-' ? '0' : shortened);
  }

  clear(): void {
    this.current.set('0');
    this.expressionState.set('');
    this.errorState.set(null);
    this.awaitingOperand = false;
    this.hasResult = false;
  }

  private resetForNewInput(digit: CalculatorDigit): void {
    this.expressionState.set('');
    this.current.set(digit);
    this.errorState.set(null);
    this.awaitingOperand = false;
    this.hasResult = false;
  }

  private formatResult(value: number): string {
    return Number.parseFloat(value.toPrecision(12)).toString();
  }

  private evaluate(expression: string): number {
    const tokens: string[] = [];
    const matcher = /\s*(\d+(?:\.\d*)?|\.\d+|[+\-×÷])/y;
    let offset = 0;

    while (offset < expression.length) {
      matcher.lastIndex = offset;
      const match = matcher.exec(expression);
      const token = match?.[1];
      if (!match || token === undefined) {
        throw new RangeError('Expresión matemática inválida');
      }
      tokens.push(token);
      offset = matcher.lastIndex;
    }

    let position = 0;
    const parseFactor = (): number => {
      const token = tokens[position] ?? '';
      if (token === '+' || token === '-') {
        position += 1;
        const value = parseFactor();
        return token === '-' ? -value : value;
      }
      if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
        throw new RangeError('Expresión matemática inválida');
      }
      position += 1;
      return Number(token);
    };

    const parseTerm = (): number => {
      let value = parseFactor();
      while (tokens[position] === '×' || tokens[position] === '÷') {
        const operator = tokens[position];
        position += 1;
        const right = parseFactor();
        if (operator === '÷' && right === 0) {
          throw new DivisionByZeroError();
        }
        value = operator === '×' ? value * right : value / right;
      }
      return value;
    };

    const parseSum = (): number => {
      let value = parseTerm();
      while (tokens[position] === '+' || tokens[position] === '-') {
        const operator = tokens[position];
        position += 1;
        const right = parseTerm();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    };

    const result = parseSum();
    if (position !== tokens.length) {
      throw new RangeError('Expresión matemática inválida');
    }
    return result;
  }
}
