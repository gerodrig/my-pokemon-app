import { sum } from './sum.helper';

describe('sum.helper.ts', () => {
  it('Should sum 2 number', () => {
    //Arrange
    const num1 = 10;
    const num2 = 20;

    //Act
    const result = sum(num1, num2);

    //Assert
    expect(result).toBe(num1 + num2);
  });
});
