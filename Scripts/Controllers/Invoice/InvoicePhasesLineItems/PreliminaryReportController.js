lssMvcApp.controllerProvider.register("PreliminaryReportCtrl", ['$scope', '$timeout', '$filter', 'commonLssService', function ($scope, $timeout, $filter, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Preliminary Report");

    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");
    $scope.Labels = commonLssService.getCurrentLabels();
    
    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.lblHomePrelimTtlEmail,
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
        MailBCC:"",
        Subject: "",
        MailNotes: "",
    }


    //if (typeof ($scope.$parent.titleforPrelimHeading) != 'undefined' && $scope.$parent.titleforPrelimHeading == 'Linetem') {
    //    $("#PrelimHeading").removeClass("pageTitleReports");
    //    $("#PrelimHeading").addClass("popup-pageTitle");
    //}
    $scope.component = localStorageService.get("invPhaseCode");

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
    //        title.appendChild(document.createTextNode('Preliminary Report, Invoice No: ' + $scope.invoiceIds + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.prelimReportSource = new kendo.data.DataSource({
        //type: "json",
        transport: {
            read: {
                url: getPrelimReportDataAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId,
                    employeeId: profileData.EmployeeId,
                    component: $scope.component
                }
            }
        },
        schema: {
            model: {
                id: "",
                fields: {
                    ReportDetails: { type: "string" },
                    ReportHeader: { type: "string" },
                    ReportSummary: { type: "string" },
                    SortXML: { type: "string" }
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.emailObject.Flags.MailSend = true;
            $scope.ReportData = e.response;
            var date = new Date($scope.ReportData.ReportHeader.InvoiceDt);
            $scope.ReportData.ReportHeader.InvoiceDt = $filter('date')(new Date($scope.ReportData.ReportHeader.InvoiceDt), 'MM/dd/yyyy');
            $scope.ReportData.ReportHeader.ReceiptDt = $filter('date')(new Date($scope.ReportData.ReportHeader.ReceiptDt), 'MM/dd/yyyy');
           
            var formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 4, //LSS-5632 round off issue 
            });

            $scope.ReportData.ReportHeader.Fees = formatter.format($scope.ReportData.ReportHeader.Fees);
            $scope.ReportData.ReportHeader.Expenses = formatter.format($scope.ReportData.ReportHeader.Expenses);
            $scope.ReportData.ReportHeader.Total = formatter.format($scope.ReportData.ReportHeader.Total);
            if ($scope.ReportData.ReportHeader.ASTERISK_CLAIM_NO_EMAIL_SUBJECT == "Y") 
                $scope.emailObject.Subject = "*" + $scope.ReportData.ReportHeader.ClaimNum + " Preliminary Report For Matter: " + $scope.ReportData.ReportHeader.MatterId;
            else
                $scope.emailObject.Subject = $scope.Labels.SubjectFirstPart + $scope.ReportData.ReportHeader.ClaimNum + $scope.Labels.SubjectSecondPart + $scope.ReportData.ReportHeader.MatterId + ")";

            var feeSummaryLine = $scope.ReportData.ReportSummary.Fees.filter(function (obj) {
                return obj.ChargeType == 'F';
            });

            $scope.showFeesSummary = (feeSummaryLine.length > 0);

            var expenseSummaryLine = $scope.ReportData.ReportSummary.Fees.filter(function (obj) {
                return obj.ChargeType == 'E';
            });

            $scope.showExpensesSummary = (expenseSummaryLine.length > 0);

            $scope.totalSubmitted = 0;
            $scope.totalReduction = 0;
            $scope.totalPayable = 0;
            for (var i = 0; i < $scope.ReportData.ReportSummary.SummaryLineItems.length; i++) {
                $scope.totalSubmitted += $scope.ReportData.ReportSummary.SummaryLineItems[i].Submitted;
                $scope.totalReduction += $scope.ReportData.ReportSummary.SummaryLineItems[i].AuditedReduction;
                $scope.totalPayable += $scope.ReportData.ReportSummary.SummaryLineItems[i].AuditedPayable;

                $scope.ReportData.ReportSummary.SummaryLineItems[i].Submitted = formatter.format($scope.ReportData.ReportSummary.SummaryLineItems[i].Submitted);
                $scope.ReportData.ReportSummary.SummaryLineItems[i].AuditedReduction = formatter.format($scope.ReportData.ReportSummary.SummaryLineItems[i].AuditedReduction);
                $scope.ReportData.ReportSummary.SummaryLineItems[i].AuditedPayable = formatter.format($scope.ReportData.ReportSummary.SummaryLineItems[i].AuditedPayable);
            }

            $scope.totalSubmitted = formatter.format($scope.totalSubmitted);
            $scope.totalReduction = formatter.format($scope.totalReduction);
            $scope.totalPayable = formatter.format($scope.totalPayable);

            for (var i = 0; i < $scope.ReportData.ReportSummary.Fees.length; i++) {
                $scope.ReportData.ReportSummary.Fees[i].Subamt = formatter.format($scope.ReportData.ReportSummary.Fees[i].Subamt);
                $scope.ReportData.ReportSummary.Fees[i].FinalRed = formatter.format($scope.ReportData.ReportSummary.Fees[i].FinalRed);
                $scope.ReportData.ReportSummary.Fees[i].FinalPay = formatter.format($scope.ReportData.ReportSummary.Fees[i].FinalPay);
            }

            for (var i = 0; i < $scope.ReportData.ReportDetails.LineItems.length; i++) {
                if ($scope.ReportData.ReportDetails.LineItems[i].TypeCD == 'F' || $scope.ReportData.ReportDetails.LineItems[i].TypeCD == 'E') {
                    $scope.ReportData.ReportDetails.Total.Units += $scope.ReportData.ReportDetails.LineItems[i].Units;
                    $scope.ReportData.ReportDetails.Total.AuditedUnits += $scope.ReportData.ReportDetails.LineItems[i].AuditedUnits;
                    $scope.ReportData.ReportDetails.Total.Amount += $scope.ReportData.ReportDetails.LineItems[i].Amount;
                    $scope.ReportData.ReportDetails.Total.AuditedAmount += $scope.ReportData.ReportDetails.LineItems[i].AuditedAmount;
                    $scope.ReportData.ReportDetails.Total.Reduction += $scope.ReportData.ReportDetails.LineItems[i].Reduction;
                    
                    $scope.ReportData.ReportDetails.LineItems[i].Rate = formatter.format($scope.ReportData.ReportDetails.LineItems[i].Rate);
                    $scope.ReportData.ReportDetails.LineItems[i].AuditedRate = formatter.format($scope.ReportData.ReportDetails.LineItems[i].AuditedRate);
                    $scope.ReportData.ReportDetails.LineItems[i].Amount = formatter.format($scope.ReportData.ReportDetails.LineItems[i].Amount);
                    $scope.ReportData.ReportDetails.LineItems[i].AuditedAmount = formatter.format($scope.ReportData.ReportDetails.LineItems[i].AuditedAmount);
                    $scope.ReportData.ReportDetails.LineItems[i].Reduction = formatter.format($scope.ReportData.ReportDetails.LineItems[i].Reduction);

                    for (var j = 0; j < $scope.ReportData.ReportDetails.LineItems[i].SubTotals.length; j++) {
                        $scope.ReportData.ReportDetails.LineItems[i].SubTotals[j].Amount = formatter.format($scope.ReportData.ReportDetails.LineItems[i].SubTotals[j].Amount);
                        $scope.ReportData.ReportDetails.LineItems[i].SubTotals[j].AuditedAmount = formatter.format($scope.ReportData.ReportDetails.LineItems[i].SubTotals[j].AuditedAmount);
                        $scope.ReportData.ReportDetails.LineItems[i].SubTotals[j].Reduction = formatter.format($scope.ReportData.ReportDetails.LineItems[i].SubTotals[j].Reduction);
                    }
                }
            }

            $scope.ReportData.ReportDetails.Total.Units = formatter.format($scope.ReportData.ReportDetails.Total.Units);
            $scope.ReportData.ReportDetails.Total.AuditedUnits = formatter.format($scope.ReportData.ReportDetails.Total.AuditedUnits);
            $scope.ReportData.ReportDetails.Total.Amount = formatter.format($scope.ReportData.ReportDetails.Total.Amount);
            $scope.ReportData.ReportDetails.Total.AuditedAmount = formatter.format($scope.ReportData.ReportDetails.Total.AuditedAmount);
            $scope.ReportData.ReportDetails.Total.Reduction = formatter.format($scope.ReportData.ReportDetails.Total.Reduction);

            $scope.SortString = $scope.Labels.SortOrder;
            $scope.FilterString = $scope.Labels.Filter;

            var xmlDoc = jQuery.parseXML($scope.ReportData.SortXML);

            var xCriteriaNodes = xmlDoc.firstChild.childNodes;
            var len = xCriteriaNodes.length;

            for (var i = 0; i < len; i++)
                if (xCriteriaNodes[i].nodeName == "filter")
                    $scope.FilterString += xCriteriaNodes[i].getAttribute("name") + ", ";

            if ($scope.FilterString == $scope.Labels.Filter)
                $scope.FilterString += $scope.Labels.None + ", ";

            $scope.FilterString = $scope.FilterString.substring(0, $scope.FilterString.length - 2);

            var sortNodes = xmlDoc.getElementsByTagName('sort-order');
            if (sortNodes.length > 0) {
                var SortCriteria = '';
                for (var a = 1; a <= 20; a++) {
                    if (typeof ($(sortNodes[0]).find("[seq='" + (a) + "']")[0]) != 'undefined') {
                        SortCriteria = $(sortNodes[0]).find("[seq='" + (a) + "']")[0].textContent + "(" + $(sortNodes[0]).find("[seq='" + (a) + "']")[0].getAttribute("order") + "),";
                        $scope.SortString += SortCriteria;
                    }
                }
                //-------------------------------------------------------------------------
                // If not known sort Criteria then use the default 
                //-------------------------------------------------------------------------
                if (SortCriteria == '') {
                    $scope.SortString += "Reduction Type (ASC), Timekeeper (DESC)";
                } else {
                    $scope.SortString = $scope.SortString.substring(0, $scope.SortString.length - 1);
                }
            }

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }

            $scope.EmailBodyContent = document.getElementById("RptParent").innerHTML;
            document.getElementById("RptParent").innerHTML = $scope.EmailBodyContent;
            //loadPdfReport($('#RptParent')[0].innerHTML, '#pdfContainer');
            //commonLssService.DownloadReport($('#RptParent')[0].innerHTML);
            kendo.ui.progress($(document.body), false);
            if ($scope.DisplayPrevRecapRptInTab == 'Y') {
                $scope.print(true);
            }
            
        }
    });

    //$('#RptParent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.prelimReportSource.read();

    $scope.sendEmail = function () {
        if ($scope.emailObject.Flags.MailSend == true) {
            $scope.emailObject.Flags.MailSend = false;
                var body = $scope.EmailBodyContent;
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
        var printWindow = window.open('PreliminaryReport', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>Preliminary Report, Invoice No: ' + $scope.invoiceIds + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        //document.getElementById('RptParent').innerHTML = printContents;

        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    //LSS-5646 - Set report content height based on window height.
    function resizeContainer() {
        var windowHeight = $(window).height();
        var reportHeaderHeight = $('#divmailinfoDir').outerHeight();
        //$("#PdfParentContainer").height(windowHeight - reportHeaderHeight - 115);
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