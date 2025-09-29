lssMvcApp.controllerProvider.register("TrackSummaryReportCtrl", ['$scope', '$timeout', '$filter', 'commonLssService', function ($scope, $timeout, $filter, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Track Summary Report");

    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");
    
    $scope.Labels = commonLssService.getCurrentLabels();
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

    $scope.invoiceId = localStorageService.get("selectedinvoices");

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

    //if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //    newWindow = window.open("", "_blank");
    //    if (newWindow != null) {
    //        var title = document.createElement('title');
    //        title.appendChild(document.createTextNode('Track Code Summary Report, Invoice No: ' + $scope.invoiceId + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.reportSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: getTrackSummaryReportDataAPI,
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
                    LineItemTypes: { type: "string" },
                    ReportHeader: { type: "string" },
                    TrackCodes: { type: "string" }
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.emailObject.Flags.MailSend = true;
            $scope.ReportData = e.response;
            var formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 2,
                    });
            for(var i=0;i<$scope.ReportData.ReportHeader.length;i++)
            {
                $scope.ReportData.ReportHeader[i].InvoiceDt = $filter('date')(new Date($scope.ReportData.ReportHeader[i].InvoiceDt), 'MM/dd/yyyy');
                $scope.ReportData.ReportHeader[i].ReceiptDt = $filter('date')(new Date($scope.ReportData.ReportHeader[i].ReceiptDt), 'MM/dd/yyyy');
                $scope.ReportData.ReportHeader[i].Fees = formatter.format($scope.ReportData.ReportHeader[i].Fees);
                $scope.ReportData.ReportHeader[i].Expenses = formatter.format($scope.ReportData.ReportHeader[i].Expenses);
                $scope.ReportData.ReportHeader[i].Total = formatter.format($scope.ReportData.ReportHeader[i].Total);
            }
            $scope.Data =[];
            var fee=false;
            var expense = false;
            angular.forEach($scope.ReportData.TrackCodes, function (value, key) {
              
                
                    if (value.LineItemTypeCode == "F" && fee == false) {
                        $scope.Data.push({ "LineItemTypeDesc": "Fee", "LineItemTypeCode": "F" });
                        fee = true;
                    }

                    if (value.LineItemTypeCode == "E" && expense == false) {
                        $scope.Data.push({ "LineItemTypeDesc": "Expense", "LineItemTypeCode": "E" });
                        expense = true;
                    }
              
                   
               
            });

            $scope.Data = $scope.Data.reverse();

          

           
            for (var i = 0; i < $scope.ReportData.TrackCodes.length; i++) {
                $scope.ReportData.TrackCodes[i].Amount = formatter.format($scope.ReportData.TrackCodes[i].Amount);
                $scope.ReportData.TrackCodes[i].AuditedAmount = formatter.format($scope.ReportData.TrackCodes[i].AuditedAmount);
            }

            if ($scope.ReportData.ReportHeader[0].ASTERISK_CLAIM_NO_EMAIL_SUBJECT_IND === "Y") {
                $scope.emailObject.Subject = "*" + $scope.ReportData.ReportHeader[0].ClaimNum + " Track Summary Report For Matter:" + $scope.ReportData.ReportHeader[0].MatterId;
            }
            else {
                $scope.emailObject.Subject = $scope.Labels.SubjectFirstPart + $scope.ReportData.ReportHeader[0].ClaimNum + $scope.Labels.SubjectSecondPart + $scope.ReportData.ReportHeader[0].MatterId + ")";
            }

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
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
    $scope.reportSource.read();


    $scope.sendEmail = function () {
        if ($scope.emailObject.Flags.MailSend == true) {
            $scope.emailObject.Flags.MailSend = false;

            var body = document.getElementById("RptParent").innerHTML;
            body = body.trim().replace(/>\s+</g, '><');

            $timeout(function () {
                var dataJSON = {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId.split(",")[0],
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
                        showLssNotification('', $scope.Labels.EmailConfirmation, 'success');
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                    },
                    error: function (result) {
                        $scope.emailObject.Flags.MailSend = true;
                        showLssNotification('', result.responseJSON.ExceptionMessage, 'Error');
                    }
                });
            });
        }
    }

    $scope.print = function (NoPrintDialog) {
        var printContents = document.getElementById('RptParent').innerHTML;
        var printWindow = window.open('TrackSummaryReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>Track Code Summary Report, Invoice No: ' + $scope.invoiceId + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        //document.getElementById('RptParent').innerHTML = printContents;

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