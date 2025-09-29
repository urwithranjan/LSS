lssMvcApp.directive('emailTemplateDirective', ['$timeout', '$controller', '$filter', 'commonLssService', function ($timeout, $controller, $filter, commonLssService) {
    var directive = {};
    var globalToEmail = "";
    var globalCcEmail = "";
    var globalBcEmail = "";

    var controller = ['$scope', function ($scope) {

        function init() {
            globalToEmail = "";
            globalCcEmail = "";
            globalBcEmail = "";

            if ($scope.emailObject.MailCC != '') {
                $scope.showCCBox = true;
            }
            if ($scope.emailObject.MailBCC != '') {
                $scope.showBCCBox = true;
            }
        }


        $scope.sendEmailFromDirective = function () {
            var profileData = localStorageService.get("userProfileData");
            var mailNotes = $("#mailNotesDir")[0].value;
            var ReportHeader = $("#divmailinfoDir")[0];
            var mailFrom = $("#divmailinfoDir").find("#fromMailDir")[0];
            var mailTo = $("#divmailinfoDir").find("#toMailDir")[0];
            var mailCC = $("#divmailinfoDir").find("#ccMailDir")[0];
            var mailBCC = $("#divmailinfoDir").find("#bccMailDir")[0];
            var mailSubject = $("#divmailinfoDir").find("#subjectMailDir")[0];
            mailFrom.val = profileData.UserEmail;
            var validator = commonLssService.EmailValidation(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);

            if (validator.validate()) {
                globalToEmail = "";
                globalCcEmail = "";
                globalBcEmail = "";
                $scope.sendEmail();
            }
        };

        $scope.Labels = commonLssService.getCurrentLabels();
        var params = commonLssService.getPopupParameters();

        if ($scope.emailObject.InvoiceId != undefined)
            $scope.InvoiceId = $scope.emailObject.InvoiceId;
        else
            $scope.InvoiceId = 0;
        var searchDirScope = $scope.$new();
        var searchDirController = $controller('SearchDirCtrl', {
            $scope: searchDirScope
        });
        $scope.SearchDirectory = function (event, boundEmail) {
            event.preventDefault();
            $scope.boundEmail = boundEmail;
            $("#directoryWindow").html("");
            $scope.directoryWindow.unbind("activate");
            $scope.directoryWindow.refresh({
                url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
            });

            $scope.directoryWindow.title($scope.Labels.DirectorySearchScreenTitle);
            $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);

            $scope.directoryWindow.open().center();
        };
        $scope.OpenDirectorySearch = function () {
            globalToEmail = (globalToEmail != "") ? globalToEmail : $("#divmailinfoDir").find("#toMailDir")[0].value;
            globalCcEmail = (globalCcEmail != "") ? globalCcEmail : $("#divmailinfoDir").find("#ccMailDir")[0].value;
            globalBcEmail = (globalBcEmail != "") ? globalBcEmail : $("#divmailinfoDir").find("#bccMailDir")[0].value;
            searchDirScope.OpenEmail($scope.InvoiceId);
        };
        $scope.showCC = function () {
            $scope.showCCBox = !$scope.showCCBox;
        };
        $scope.showBCC = function () {
            $scope.showBCCBox = !$scope.showBCCBox;
        };


        searchDirScope.$on('employee-assigned', function (event, returnObj) {
            let currentValue = $('#' + $scope.boundEmail).val();
            if (typeof currentValue === 'undefined') {
                currentValue = '';
            }
            if (currentValue.length > 0 && currentValue.substr(currentValue.length - 1, 1) != ',' && currentValue.substr(currentValue.length - 1, 1) != ';') {
                currentValue += ';';
            }
            $('#' + $scope.boundEmail).val(currentValue + returnObj.assignedEmails);

            if ($scope.boundEmail == "toMailDir") {
                $scope.emailObject.MailTo = (globalToEmail != "") ? (globalToEmail + ";" + returnObj.assignedEmails) : returnObj.assignedEmails;
                globalToEmail = $scope.emailObject.MailTo;
            }
            else {
                $scope.emailObject.MailTo = globalToEmail;
            }

            if ($scope.boundEmail == "ccMailDir") {
                $scope.emailObject.MailCC = (globalCcEmail != "") ? (globalCcEmail + ";" + returnObj.assignedEmails) : returnObj.assignedEmails;
                globalCcEmail = $scope.emailObject.MailCC;
            }
            else {
                $scope.emailObject.MailCC = globalCcEmail;
            }

            if ($scope.boundEmail == "bccMailDir") {
                $scope.emailObject.MailBCC = (globalBcEmail != "") ? (globalBcEmail + ";" + returnObj.assignedEmails) : returnObj.assignedEmails;
                globalBcEmail = $scope.emailObject.MailBCC;
            }
            else {
                $scope.emailObject.MailBCC = globalBcEmail;
            }

            $scope.directoryWindow.close();
        });

        init();

        angular.extend($scope.emailObject, {
            directiveFunction: function () {
                init();
            }
        });

    }];

    directive.restrict = 'E';
    directive.templateUrl = 'Views/Directive/EmailTemplate.html';
    directive.scope = {
        emailObject: "=",
        sendEmail: '&',
        printReport: '&',
        closeReport: '&'
    }
    directive.controller = controller;

    return directive;
}]);