lssMvcApp.controllerProvider.register("InvoiceSummaryReportCtrl", ['$scope', '$timeout', '$filter', 'commonLssService', function ($scope, $timeout, $filter, commonLssService) {
    updateTokens();
    // This InvoiceSummaryReportController.js javascript file referred by two files "InvoiceSummaryReport.htm"  & "InvoiceSummaryReport.html"
    //LSS-1707 -In the panel line item configuration if Invoice summary is set to true then invoice summary report should be loaded automatically while opening panelline item page.
    // We are not able to load the original htm file("InvoiceSummaryReport.htm") in the popup. so we created one new file with the extension .html("InvoiceSummaryReport.html").
    //So whatever UI changes made in .htm file should also update in .html
    commonLssService.setTitle("Invoice Summary Report");
    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");


    //var url = window.location.hash;
    //var isPopup = url.substring(url.lastIndexOf('/') + 1);
    var params = commonLssService.getPopupParameters();
    if (params != undefined)
        var isPopup = params.isPopup;
    if (isPopup === "1")
    {
        //$('#layoutHeader').hide(); //Hide the layout header.
        //$('#layoutFooter').hide(); //Hide the layout footer.
    }




    //$scope.Labels = GetScreenLocalizationLabels("InvoiceSummaryReport");
    $scope.Labels = commonLssService.getCurrentLabels();

    //$scope.MailTo = profileData.UserEmail;
    //$scope.MailCC = "";
    //$scope.MailBCC = "";
    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.Email,
            PrintButton: "Print",
            To: $scope.Labels.To,
            CC: $scope.Labels.CC,
            BCC: "BCC",
            Subject: $scope.Labels.Subject,
            TextEntryArea: $scope.Labels.EmailTextEntryArea,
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

    $scope.showMailPanel = false;
    $scope.showFeesSummary = false;

    if (typeof(localStorageService.get("invoiceResult")) == 'undefined' || localStorageService.get("invoiceResult") == null) {
        $scope.invoiceIds = localStorageService.get("selectedinvoices");
    }
    else {

        $scope.invoiceIds = localStorageService.get("invoiceResult");
        localStorageService.remove("invoiceResult");
    }
    $scope.matterId = localStorageService.get("SelectedMatterId");

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

    //if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //    newWindow = window.open("", "_blank");
    //    if (newWindow != null) {
    //        var title = document.createElement('title');
    //        title.appendChild(document.createTextNode('Invoice Summary Report, Invoice No: ' + $scope.invoiceIds + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.reportSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: getInvoiceSummaryReportDataAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceIds: $scope.invoiceIds,
                    matterId: $scope.matterId
                }
            }
        },
        schema: {
            model: {
                id: "",
                fields: {
                    ReportHeader: { type: "string" },
                    ReportMatterSummary: { type: "string" },
                    ReportSummary: { type: "string" }
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.emailObject.Flags.MailSend = true;
            $scope.ReportDataList = e.response;
	        $scope.Subject = '';
            $.each($scope.ReportDataList, function (key, data) {
                data.ReportHeader.InvoiceDt = $filter('date')(new Date(data.ReportHeader.InvoiceDt), 'MM/dd/yyyy');
                data.ReportHeader.ReceiptDt = $filter('date')(new Date(data.ReportHeader.ReceiptDt), 'MM/dd/yyyy');

                var formatter = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 2,
                });

                if(data.ReportHeader.ASTERISK_CLAIM_NO_EMAIL_SUBJECT_IND == "Y")
                    $scope.emailObject.Subject = $scope.Subject + "*" + data.ReportHeader.ClaimNum + " Summary Report For Matter: " + data.ReportHeader.MatterId;
                else
                    $scope.emailObject.Subject = $scope.Subject + $scope.Labels.SubjectFirstPart + data.ReportHeader.ClaimNum + $scope.Labels.SubjectSecondPart + data.ReportHeader.MatterId + ")" + ";";

                var feeSummaryLine = data.ReportSummary.Fees.filter(function (obj) {
                    return obj.ChargeType == 'F';
                });

                data.showFeesSummary = (feeSummaryLine.length > 0);

                data.FeesAmount = data.showFeesSummary ? feeSummaryLine[0].Subamt : '0.00';   /*LSS-10497*/
                data.FeesAmount = formatter.format(data.FeesAmount);

                var expenseSummaryLine = data.ReportSummary.Fees.filter(function (obj) {
                    return obj.ChargeType == 'E';
                });

                data.showExpensesSummary = (expenseSummaryLine.length > 0);

                data.ExpensesAmount = data.showExpensesSummary ? expenseSummaryLine[0].Subamt : '0.00';

                data.ExpensesAmount = formatter.format(data.ExpensesAmount);

                data.invoiceTotal = 0;
                data.totalReduction = 0;
                data.totalPayable = 0;
                for (var i = 0; i < data.ReportSummary.SummaryLineItems.length; i++) {
                    data.invoiceTotal += data.ReportSummary.SummaryLineItems[i].Submitted;
                    data.totalReduction += data.ReportSummary.SummaryLineItems[i].AuditedReduction;
                    data.totalPayable += data.ReportSummary.SummaryLineItems[i].AuditedPayable;

                    data.ReportSummary.SummaryLineItems[i].Submitted = formatter.format(data.ReportSummary.SummaryLineItems[i].Submitted);
                    data.ReportSummary.SummaryLineItems[i].AuditedReduction = formatter.format(data.ReportSummary.SummaryLineItems[i].AuditedReduction);
                    data.ReportSummary.SummaryLineItems[i].AuditedPayable = formatter.format(data.ReportSummary.SummaryLineItems[i].AuditedPayable);
                }

                data.invoiceTotal = formatter.format(data.invoiceTotal);
                data.totalSubmitted = formatter.format(data.ReportHeader.Submitted);
                data.totalReduction = formatter.format(data.totalReduction);
                data.totalPayable = formatter.format(data.totalPayable);

                for (var i = 0; i < data.ReportSummary.Fees.length; i++) {
                    data.ReportSummary.Fees[i].Subamt = formatter.format(data.ReportSummary.Fees[i].Subamt);
                    data.ReportSummary.Fees[i].FinalRed = formatter.format(data.ReportSummary.Fees[i].FinalRed);
                    data.ReportSummary.Fees[i].FinalPay = formatter.format(data.ReportSummary.Fees[i].FinalPay);
                }

                data.totalMatterSubmitted = 0;
                data.totalMatterReduction = 0;
                data.totalMatterPayable = 0;
                for (var i = 0; i < data.ReportMatterSummary.SummaryLineItems.length; i++) {
                    data.totalMatterSubmitted += data.ReportMatterSummary.SummaryLineItems[i].Submitted;
                    data.totalMatterReduction += data.ReportMatterSummary.SummaryLineItems[i].AuditedReduction;
                    data.totalMatterPayable += data.ReportMatterSummary.SummaryLineItems[i].AuditedPayable;

                    data.ReportMatterSummary.SummaryLineItems[i].Submitted = formatter.format(data.ReportMatterSummary.SummaryLineItems[i].Submitted);
                    data.ReportMatterSummary.SummaryLineItems[i].AuditedReduction = formatter.format(data.ReportMatterSummary.SummaryLineItems[i].AuditedReduction);
                    data.ReportMatterSummary.SummaryLineItems[i].AuditedPayable = formatter.format(data.ReportMatterSummary.SummaryLineItems[i].AuditedPayable);
                }

                data.totalMatterSubmitted = formatter.format(data.totalMatterSubmitted);
                data.totalMatterReduction = formatter.format(data.totalMatterReduction);
                data.totalMatterPayable = formatter.format(data.totalMatterPayable);

                for (var i = 0; i < data.ReportMatterSummary.Fees.length; i++) {
                    data.ReportMatterSummary.Fees[i].Subamt = formatter.format(data.ReportMatterSummary.Fees[i].Subamt);
                    data.ReportMatterSummary.Fees[i].FinalRed = formatter.format(data.ReportMatterSummary.Fees[i].FinalRed);
                    data.ReportMatterSummary.Fees[i].FinalPay = formatter.format(data.ReportMatterSummary.Fees[i].FinalPay);
                }

                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
            });

            $scope.EmailBodyContent = document.getElementById("RptParent").innerHTML;
            document.getElementById("RptParent").innerHTML = $scope.EmailBodyContent;
            kendo.ui.progress($(document.body), false);
            if ($scope.DisplayPrevRecapRptInTab == "Y") {
                $scope.print(true);
            }
            loadPdfReport($('#RptParent')[0].innerHTML, '#pdfContainer');
            //commonLssService.DownloadReport($('#RptParent')[0].innerHTML);
        }
    });
    $('#RptParent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.reportSource.read();

    $scope.sendEmail = function () {

        if ($scope.emailObject.Flags.MailSend == true) {
        $scope.emailObject.Flags.MailSend = false;

            var body = $scope.EmailBodyContent;
            body = body.trim().replace(/>\s+</g, '><');

            $timeout(function () {
                var dataJSON = {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceIds.split(',')[0],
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
                        //Will close dialog box
                        $scope.txt = GetScreenLocalizationLabels("CommonRptMessage");
                        //bootbox.alert({
                        //    message: $scope.Labels.EmailConfirmation,
                        //    title: "Information"
                        //});
                        showLssNotification('', $scope.Labels.EmailConfirmation, 'success');
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                    },
                    error: function (result) {
                        showLssNotification('', result.responseJSON.ExceptionMessage, 'Error');
                        $scope.emailObject.Flags.MailSend = true;
                        //alert("Unable to send Email.");
                    }
                });
            });
        }
    }

    $scope.print = function (NoPrintDialog) {
        var printContents = document.getElementById('RptParent').innerHTML;
        var printWindow = window.open('InvoiceSummaryReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>Invoice Summary Report, Invoice No: ' + $scope.invoiceIds + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        
        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    //LSS-5646 - Set report content height based on window height.
    function resizeContainer() {
        var windowHeight = $(window).height();
        var reportHeaderHeight = $('#divmailinfoDir').outerHeight();
        $("#PdfParentContainer").height(windowHeight - 107 - 115);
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
    resizeContainer();
    $(window).resize(resizeContainer);

}]);