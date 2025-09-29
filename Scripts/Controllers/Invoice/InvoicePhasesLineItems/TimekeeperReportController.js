lssMvcApp.controllerProvider.register("TimekeeperReportCtrl", ['$scope', '$timeout', '$filter', 'commonLssService', function ($scope, $timeout, $filter, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Timekeeper Report");

    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");

    $scope.LabelsTimekeeper = commonLssService.getCurrentLabels();
    $scope.emailObject = {
        Labels: {
            SendButton: $scope.LabelsTimekeeper.lblTimeRptEml,
            PrintButton: "Print",
            To: $scope.LabelsTimekeeper.To,
            CC: $scope.LabelsTimekeeper.CC,
            BCC: "BCC",
            Subject: $scope.LabelsTimekeeper.Subject,
            TextEntryArea: $scope.LabelsTimekeeper.EmailTextEntryArea,
        },
        Flags: {
            ShowPrintButton: true,
            IsReceiptsExists: false,
            MailSend: false
        },
        MailTo: profileData.UserEmail,
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: "",
    }

    $scope.lineCount = 1;

    //TODO take this from parent page
    $scope.component = "ANA";

    $scope.showMailPanel = false;
    $scope.showFeesSummary = false;
    if (typeof (localStorageService.get("invoiceResult")) == 'undefined' || localStorageService.get("invoiceResult") == null) {
        $scope.invoiceId = localStorageService.get("selectedinvoices");
    }
    else {
        $scope.invoiceId = localStorageService.get("invoiceResult");
        localStorageService.remove("invoiceResult");

    }

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

    //if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //    newWindow = window.open("", "_blank");
    //    if (newWindow != null) {
    //        var title = document.createElement('title');
    //        title.appendChild(document.createTextNode('Timekeeper Summary Report, Invoice No: ' + $scope.invoiceIds + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.ReportSource = new kendo.data.DataSource({
        //type: "json",
        transport: {
            read: {
                url: getTimekeeperSummaryReportDataAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId
                }
            }
        },
        schema: {
            model: {
                id: "",
                fields: {
                    ReportHeader: { type: "string" },
                    ReportSummary: { type: "string" },
                    ReportTKSummary: { type: "string" }
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.emailObject.Flags.MailSend = true;

            $scope.ReportData = e.response;
            $scope.InvoiceTotal = 0;
            angular.forEach($scope.ReportData.ReportSummary.SummaryLineItems, function (value, key) {
                $scope.InvoiceTotal = $scope.InvoiceTotal + value.Submitted;

            });

            $scope.ReportData.ReportHeader.InvoiceDt = $filter('date')(new Date($scope.ReportData.ReportHeader.InvoiceDt), 'MM/dd/yyyy');
            $scope.ReportData.ReportHeader.ReceiptDt = $filter('date')(new Date($scope.ReportData.ReportHeader.ReceiptDt), 'MM/dd/yyyy');

            var formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
            });

            $scope.ReportData.ReportHeader.Fees = formatter.format($scope.ReportData.ReportHeader.Fees);
            $scope.ReportData.ReportHeader.Expenses = formatter.format($scope.ReportData.ReportHeader.Expenses);
            $scope.ReportData.ReportHeader.Total = formatter.format($scope.ReportData.ReportHeader.Total);

            if ($scope.ReportData.ReportHeader.ASTERISK_CLAIM_NO_EMAIL_SUBJECT_IND == "Y")
                $scope.emailObject.Subject = "*" + $scope.ReportData.ReportHeader.ClaimNum + " Timekeeper Summary Report For Matter: " + $scope.ReportData.ReportHeader.MatterId;
            else
                $scope.emailObject.Subject = $scope.LabelsTimekeeper.SubjectFirstPart + $scope.ReportData.ReportHeader.ClaimNum + $scope.LabelsTimekeeper.SubjectSecondPart + $scope.ReportData.ReportHeader.MatterId + ")";

            var feeSummaryLine = $scope.ReportData.ReportSummary.Fees.filter(function (obj) {
                return obj.ChargeType == 'F';
            });

            $scope.showFeesSummary = (feeSummaryLine.length > 0);

            $scope.FeesAmount = $scope.showFeesSummary ? feeSummaryLine[0].Subamt : '0.00';

            var expenseSummaryLine = $scope.ReportData.ReportSummary.Fees.filter(function (obj) {
                return obj.ChargeType == 'E';
            });

            $scope.showExpensesSummary = (expenseSummaryLine.length > 0);

            $scope.ExpensesAmount = $scope.showExpensesSummary ? expenseSummaryLine[0].Subamt : '0.00';
            for (var i = 0; i < $scope.ReportData.ReportTKSummary.length; i++) {
                if ($scope.ReportData.ReportTKSummary[i].SubTotals != null) {
                    $scope.ReportData.ReportTKSummary[i].SubTotals.InvAmtBilled = formatter.format($scope.ReportData.ReportTKSummary[i].SubTotals.InvAmtBilled);
                    $scope.ReportData.ReportTKSummary[i].SubTotals.InvRedAmt = formatter.format($scope.ReportData.ReportTKSummary[i].SubTotals.InvRedAmt);
                    $scope.ReportData.ReportTKSummary[i].SubTotals.CaseAmtBilled = formatter.format($scope.ReportData.ReportTKSummary[i].SubTotals.CaseAmtBilled);
                    $scope.ReportData.ReportTKSummary[i].SubTotals.CaseRedAmt = formatter.format($scope.ReportData.ReportTKSummary[i].SubTotals.CaseRedAmt);
                }

                for (var j = 0; j < $scope.ReportData.ReportTKSummary[i].TKDetails.length; j++) {
                    $scope.ReportData.ReportTKSummary[i].TKDetails[j].InvAmtBilled = formatter.format($scope.ReportData.ReportTKSummary[i].TKDetails[j].InvAmtBilled);
                    $scope.ReportData.ReportTKSummary[i].TKDetails[j].InvRedAmt = formatter.format($scope.ReportData.ReportTKSummary[i].TKDetails[j].InvRedAmt);
                    $scope.ReportData.ReportTKSummary[i].TKDetails[j].CaseAmtBilled = formatter.format($scope.ReportData.ReportTKSummary[i].TKDetails[j].CaseAmtBilled);
                    $scope.ReportData.ReportTKSummary[i].TKDetails[j].CaseRedAmt = formatter.format($scope.ReportData.ReportTKSummary[i].TKDetails[j].CaseRedAmt);
                }
            }

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            $scope.EmailContent = document.getElementById("RptParent").innerHTML;
            document.getElementById("RptParent").innerHTML = $scope.EmailContent;
            //loadPdfReport($('#RptParent')[0].innerHTML, '#pdfContainer');
            //commonLssService.DownloadReport($('#RptParent')[0].innerHTML);
            kendo.ui.progress($(document.body), false);
            if ($scope.DisplayPrevRecapRptInTab == "Y") {
                $scope.print(true);
            }
        }
    });
    //$('#RptParent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.ReportSource.read();

    $scope.sendEmail = function () {

        if ($scope.emailObject.Flags.MailSend == true) {
            $scope.emailObject.Flags.MailSend = false;

            var body = $scope.EmailContent;
            body = body.trim().replace(/>\s+</g, '><');

            $timeout(function () {
                var dataJSON = {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId,
                    mailTo: $scope.emailObject.MailTo,
                    mailFrom: profileData.UserEmail,
                    mailCC: $scope.emailObject.MailCC,
                    mailBCC: $scope.emailObject.MailBCC,
                    mailSubject: $scope.emailObject.Subject,
                    mailNotes: $scope.emailObject.MailNotes,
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
                        $scope.emailObject.Flags.MailSend = true;
                        showLssNotification('', 'Email sent successfully', 'success');
                        $scope.txt = GetScreenLocalizationLabels("CommonRptMessage");
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                    },
                    error: function (result) {
                        showLssNotification('', result.responseJSON.ExceptionMessage, 'Error');
                        $scope.emailObject.Flags.MailSend = true;
                    }
                });
            });
        }
    }

    $scope.getLineCount = function () {
        $scope.showMailPanel = true;
    }

    $scope.print = function (NoPrintDialog) {
        var printContents = document.getElementById('RptParent').innerHTML;
        var printWindow = window.open('TimekeeperReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>Timekeeper Summary Report, Invoice No: ' + $scope.invoiceId + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');

        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    //LSS-5646 - Set report content height based on window height.
    function resizeFixed() {
        var windowHeight = $(window).height();
        var reportHeaderHeight = $("#divmailinfoDir").outerHeight();
        $("#PdfParentContainer").height(windowHeight - 107 - 120);
    }

    $("body").addClass("body-noscroll");

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    //LSS-6168 - Remove body-noscroll class from body, when location change starts
    $scope.$on('$locationChangeStart', function (event, next, current) {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    resizeFixed();
    $(window).resize(resizeFixed);

}]);