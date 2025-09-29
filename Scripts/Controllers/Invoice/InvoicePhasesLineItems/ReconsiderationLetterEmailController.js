lssMvcApp.controllerProvider.register("ReconsiderationLetterEmailCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Reconsideration Letter Email");
    $scope.IsSubsequentCopy = false;
    if (typeof ($scope.$parent.PageName) != "undefined" && $scope.$parent.PageName != "")
        $scope.IsSubsequentCopy = true;

    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.MailCC = "";
    $scope.MailBCC = "";
    $scope.showSendMailOptions = false;
    $scope.showMailPanel = false;
    $scope.component = localStorageService.get("invPhaseCode");
    $scope.MailTo = $scope.component == "undefined" ? "" : profileData.UserEmail;
    $scope.invoiceId = localStorageService.get("selectedinvoices");
    var withNotes = localStorageService.get("ReconsiderationLetterEmailWithNotes");

    getTodayDate();

    if ($scope.component !== 'IRE')
        $scope.showSendMailOptions = true;

    //function for today's date
    function getTodayDate() {
        var currentDate = new Date();
        var day = currentDate.getDate();
        if (day < 10) day = '0' + day;
        var month = currentDate.getMonth() + 1;
        if (month < 10) month = '0' + month;
        var year = currentDate.getFullYear();
        $scope.CurrentDate = month + "/" + day + "/" + year;
    }

    $scope.reportSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: getReconsiderationLetterEmailDataAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId,
                    employeeId: profileData.EmployeeId,
                    fromName: profileData.FirstName,
                    phone: "",
                    component: $scope.component,
                    notes: withNotes == "true" ? "InternalNotes" : ""
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.ReportData = angular.copy(e.response);
            if ($scope.ReportData != '') {
                if (($scope.ReportData.Header.Subject || '') != '')
                    $scope.Subject = $scope.ReportData.Header.Subject;
                else
                    //$scope.Subject = $scope.Labels.EmailSubject + " " + $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterName + '_' + $scope.ReportData.Header.ReconsiderationLetterMatterData.ClaimNumber
                    //  + '_' + $scope.ReportData.Header.ReconsiderationLetterMatterData.FirmInvoiceId;

                    $scope.Subject = $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterName + ' - ' + $scope.ReportData.Header.ReconsiderationLetterMatterData.FirmInvoiceId;

                $scope.DivisionAndOffice = ($scope.ReportData.Header.DivisionAddress != null)
                    ? $scope.ReportData.Header.DivisionAddress.Division + ' - ' + $scope.ReportData.Header.DivisionAddress.DivisionOffice
                    : '';

                var feeSummaryLine = $scope.ReportData.Summary.SummaryLineItems.filter(function (obj) {
                    return obj.LineItemTypeCd == 'F';
                });

                $scope.showFeesSummary = (feeSummaryLine.length > 0);

                var expenseSummaryLine = $scope.ReportData.Summary.SummaryLineItems.filter(function (obj) {
                    return obj.LineItemTypeCd == 'E';
                });

                $scope.showExpensesSummary = (expenseSummaryLine.length > 0);

                var formatter = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 2,
                });

                $scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceFees = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceFees);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceExpenses = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceExpenses);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceTotal = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceTotal);

                $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterFees = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.MatterFees);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterExpenses = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.MatterExpenses);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterTotal = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.MatterTotal);

                for (var i = 0; i < $scope.ReportData.Summary.SummaryLineItems.length; i++) {
                    $scope.ReportData.Summary.SummaryLineItems[i].SubmittedAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].SubmittedAmount);
                    $scope.ReportData.Summary.SummaryLineItems[i].RcoAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].RcoAmount);
                    $scope.ReportData.Summary.SummaryLineItems[i].FinalAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].FinalAmount);
                    $scope.ReportData.Summary.SummaryLineItems[i].PayableAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].PayableAmount);
                }

                //$("#ReportContent").html($('#divTab').innerHTML);
            } else {
                bootbox.alert({
                    message: $scope.Labels.NoFRsMessage,
                    title: "Information"
                });
            }

            $scope.ReportData.Summary.TotalFees.SubmittedAmount = formatter.format($scope.ReportData.Summary.TotalFees.SubmittedAmount);
            $scope.ReportData.Summary.TotalFees.RcoAmount = formatter.format($scope.ReportData.Summary.TotalFees.RcoAmount);
            $scope.ReportData.Summary.TotalFees.FinalAmount = formatter.format($scope.ReportData.Summary.TotalFees.FinalAmount);
            $scope.ReportData.Summary.TotalFees.PayableAmount = formatter.format($scope.ReportData.Summary.TotalFees.PayableAmount);

            $scope.ReportData.Summary.TotalExpenses.SubmittedAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.SubmittedAmount);
            $scope.ReportData.Summary.TotalExpenses.RcoAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.RcoAmount);
            $scope.ReportData.Summary.TotalExpenses.FinalAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.FinalAmount);
            $scope.ReportData.Summary.TotalExpenses.PayableAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.PayableAmount);

            $scope.ReportData.Summary.GrandTotal.SubmittedAmount = formatter.format($scope.ReportData.Summary.GrandTotal.SubmittedAmount);
            $scope.ReportData.Summary.GrandTotal.RcoAmount = formatter.format($scope.ReportData.Summary.GrandTotal.RcoAmount);
            $scope.ReportData.Summary.GrandTotal.FinalAmount = formatter.format($scope.ReportData.Summary.GrandTotal.FinalAmount);
            $scope.ReportData.Summary.GrandTotal.PayableAmount = formatter.format($scope.ReportData.Summary.GrandTotal.PayableAmount);
            $scope.ReportData.Summary.CurrentPayAmount = formatter.format($scope.ReportData.Summary.CurrentPayAmount);

            for (var i = 0; i < $scope.ReportData.Summary.DetailLineItems.length; i++) {
                $scope.ReportData.Summary.DetailLineItems[i].Rate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].Rate);
                $scope.ReportData.Summary.DetailLineItems[i].OriginalAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].OriginalAmount);
                $scope.ReportData.Summary.DetailLineItems[i].AuditedRate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].AuditedRate);
                $scope.ReportData.Summary.DetailLineItems[i].AuditedAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].AuditedAmount);
                $scope.ReportData.Summary.DetailLineItems[i].FinalRate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].FinalRate);
                $scope.ReportData.Summary.DetailLineItems[i].FinalAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].FinalAmount);
                $scope.ReportData.Summary.DetailLineItems[i].ReconsiderationRate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].ReconsiderationRate);
                $scope.ReportData.Summary.DetailLineItems[i].ReconsiderationAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].ReconsiderationAmount);
                $scope.ReportData.Summary.DetailLineItems[i].PaymentAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].PaymentAmount);
            }

            $scope.HideNotes = (withNotes != "true");
            //$("#ReportContent").html($("#divTab").innerHTML);
            //$("#divTab").appendTo("#ReportContent");
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            loadPdfReport($('#RptParent')[0].innerHTML, '#pdfContainer');
        }
    });

    $('#RptParent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.reportSource.read();

    $scope.showMail = function () {
        $scope.showMailPanel = true;
    }

    //function to validate email address
    function isValidEmailAddress(emailAddress) {
        var rc = true;
        var emailAddrArray = emailAddress.split(new RegExp("[,;]"));
        var len_emailAddr = emailAddrArray.length;
        for (var ij = 0; ij < len_emailAddr; ij++) {
            if (isValidEmailAddress1(emailAddrArray[ij]) === false) {
                rc = false;
            }
        }
        return rc;
    }

    function isValidEmailAddress1(emailPart) {

        var re = /^.+@[a-zA-Z0-9_-]+.+(\.\w+)+$/;
        var count = 0;
        var cntReg = 0;
        if (re.test(emailPart.replace(/^\s+|\s+$/g, "")) == true) {
            for (cntReg = 0; cntReg < emailPart.length; cntReg++) {
                if (emailPart.charAt(cntReg) === '@')
                    count = count + 1;
                if (count > 1)
                    break;
            }
            if (count > 1) return false;
            else return true;
        }
        else
            return false;
    }


    $scope.sendEmail = function () {
        let bMailSend = $('#btnSendMail').prop('disabled');
        if (bMailSend == false) {
            $('#btnSendMail').prop('disabled', true);
            var mailTo = $("#mailTo")[0].value;
            var mailCC = $("#mailCC")[0].value;
            var mailBCC = $("#mailBCC")[0].value;
            var mailSubject = $("#subject")[0].value;
            var mailNotes = $("#mailNotes")[0].value;

            var validator = $("#divmailinfo").kendoValidator({
                rules: {
                    ToEmailRule: function (input) {
                        var isValid = true;
                        var ToEmail = $('#mailTo').val();
                        if (input.is("[id=mailTo]")) {
                            if (typeof ToEmail == null || ToEmail == "")
                                isValid = false;
                        }
                        return isValid;
                    },
                    ToEmailValidRule: function (input) {
                        var isValid = true;
                        var ToEmailVal = $('#mailTo').val();
                        if (input.is("[id=mailTo]")) {
                            if (ToEmailVal != "" && !isValidEmailAddress(ToEmailVal))
                                isValid = false;
                        }
                        return isValid;
                    },
                    CcEmailValidRule: function (input) {
                        var isValid = true;
                        var CcEmailVal = $('#mailCC').val();
                        if (input.is("[id=mailCC]")) {
                            if (CcEmailVal != "" && !isValidEmailAddress(CcEmailVal))
                                isValid = false;
                        }
                        return isValid;
                    },
                    BcCMailValidRule: function (input) {
                        var isValid = true;
                        var BcCMailVal = $('#mailBCC').val();
                        if (input.is("[id=mailBCC]")) {
                            if (BcCMailVal != "" && !isValidEmailAddress(BcCMailVal))
                                isValid = false;
                        }
                        return isValid;
                    },
                    SubjectRule: function (input) {
                        var isValid = true;
                        var SubVal = $('#subject').val();
                        if (input.is("[id=subject]")) {
                            if (typeof SubVal == null || SubVal == "")
                                isValid = false;
                        }
                        return isValid;
                    },
                },
                messages: {
                    ToEmailRule: $scope.Labels.msgToMailmisRequired,
                    ToEmailValidRule: $scope.Labels.msgToMailInvalid,
                    SubjectRule: $scope.Labels.msgSubRequired,
                    CcEmailValidRule: $scope.Labels.msgCcMailInvalid,
                    BcCMailValidRule: $scope.Labels.msgBCcMailInvalid,

                }


            }).data("kendoValidator");



            //if (!isValidEmailAddress(mailTo)) {
            //    showLssMessage("", "At least one valid email address is required in the 'To' field");
            //    return;
            //}
            if (validator.validate()) {
                var body = document.getElementById("divTab").outerHTML;
                body = body.trim().replace(/>\s+</g, '><');
                $timeout(function () {
                    var dataJSON = {
                        envId: profileData.EnvId,
                        invoiceId: $scope.invoiceId,
                        mailTo: mailTo,
                        mailFrom: profileData.UserEmail,
                        mailCC: mailCC,
                        mailBCC: mailBCC,
                        mailSubject: mailSubject,
                        mailNotes: mailNotes,
                        mailBodyMsg: body,
                        mailFromUser: profileData.FisrtName + " " + profileData.LastName
                    };

                    $.ajax({
                        type: 'POST',
                        url: SendPreliminaryReportAPI,
                        data: JSON.stringify(dataJSON),
                        contentType: 'application/json; charset=utf-8',
                        dataType: 'json',
                        async: false,
                        success: function (result) {
                            //Will close dialog box
                            $scope.txt = GetScreenLocalizationLabels("CommonRptMessage");
                            //bootbox.alert({
                            //    message: $scope.txt.EmailConfirmation == '' ? 'Email sent successfully' : $scope.txt.EmailConfirmation,
                            //    title: "Information"
                            //});
                            showLssNotification('', 'Email sent successfully', 'success');
                            $(".vwpanel").find(".vwpanel-close").trigger("click");
                        },
                        error: function (result) {
                            showLssNotification('', "Unable to send Email.", 'Error');
                            //alert("Unable to send Email.");
                        }
                    });
                });
            }
            else
            $('#btnSendMail').prop('disabled', false);
        }
    }

    $scope.cancelEmail = function () {
        $scope.showMailPanel = false;
    }

    $scope.print = function () {
        var printWindow = window.open('', '', 'menubar=0,location=0,left=250,height=700,width=700');
        printWindow.document.write('<html><head><title></title>');
        printWindow.document.write('</head><body >');
        printWindow.document.write(document.getElementById("divTab").outerHTML);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    }

}]);