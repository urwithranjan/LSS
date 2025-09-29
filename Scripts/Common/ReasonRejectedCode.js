//var Labels = GetScreenLocalizationLabels("InvoiceSubmissionStatus");
//var Labels = commonLssService.getCurrentLabels();
var Labels = angular.element('*[ng-app]').injector().get("commonLssService").getCurrentLabels();

var ReasonRejectedCode = [
                   { key: 'SYN', value: Labels.incomplete },
                   { key: 'PSE', value: Labels.validationerrors },
                   { key: 'PCE', value: Labels.abrerrors },
                   { key: 'WAM', value: Labels.waitingforapprovedmatter },
                   { key: 'BLR', value: Labels.Loading },
                   { key: 'BPR', value: Labels.billreview },
                   { key: 'AMR', value: Labels.WaitingtoMove },
                   { key: 'BGT', value: Labels.BudgetReview },
                   { key: 'BMR', value: Labels.Moving },
                   { key: 'BNA', value: Labels.InvoicesWaitingForApprovedBudget },
                   { key: 'FMR', value: Labels.FailedMove },
                   { key: 'OFF', value: Labels.offline },
                   { key: 'RET', value: Labels.ReturnedtoLawFirm }];