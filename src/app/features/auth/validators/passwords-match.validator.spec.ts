import { FormControl, FormGroup } from '@angular/forms';

import { passwordsMatchValidator } from './passwords-match.validator';

describe('passwordsMatchValidator', () => {
  const form = (password: string, confirmPassword: string) =>
    new FormGroup(
      { password: new FormControl(password), confirmPassword: new FormControl(confirmPassword) },
      { validators: passwordsMatchValidator },
    );

  it('passes when the passwords are equal', () => {
    expect(form('secret12', 'secret12').errors).toBeNull();
  });

  it('fails when the passwords differ', () => {
    expect(form('secret12', 'secret13').errors).toEqual({ passwordsMismatch: true });
  });

  it('does not report a mismatch while the confirmation is empty', () => {
    expect(form('secret12', '').errors).toBeNull();
  });
});
