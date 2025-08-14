import {Locator, Page} from "@playwright/test";

export class RegisterPage {
    readonly page: Page;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly registerButton: Locator;

    constructor(page: Page){
        this.page = page;
        this.firstNameInput = this.page.locator('input[name="firstName"]');
    }
}