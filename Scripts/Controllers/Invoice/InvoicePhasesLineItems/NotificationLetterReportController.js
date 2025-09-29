lssMvcApp.controllerProvider.register("NotificationLetterReportCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Notification Letter Report");
    commonLssService.updateFieldSettingsWithMatterInfo("", "");
    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");
    //$scope.Labels = GetScreenLocalizationLabels("NotificationLetterReport");
    $scope.Labels = commonLssService.getCurrentLabels();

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
    //        title.appendChild(document.createTextNode('Notification Letter, Invoice No: ' + $scope.invoiceId + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.reportSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: getNotificationLetterReportDataAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId,
                    employeeId: profileData.EmployeeId,
                    fromName: profileData.FirstName + ' ' + profileData.LastName,
                    sendEmailInd: "N"
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.ReportData = e.response;
            $scope.ReportData = $scope.ReportData.split('|')[0].replace("'><nobr>", ";display:block;'><nobr>");

            if ($scope.ReportData != '') {
                $("#ReportContent").html($scope.ReportData);
            } else {
                bootbox.alert({
                    message: $scope.Labels.NoFRsMessage,
                    title: "Information"
                });
            }

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
          
            //loadPdfReport($('#divTab')[0].innerHTML, '#pdfContainer');
            //commonLssService.DownloadReport($('#divTab')[0].innerHTML);
            kendo.ui.progress($(document.body), false);
            if ($scope.DisplayPrevRecapRptInTab == "Y") {
                $scope.print(true);
            }
        }
    });
    //$('#ReportContent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.reportSource.read();

    $scope.print = function (NoPrintDialog) {
        var printContents = $('#ReportContent')[0].innerHTML;
        var title = "Notification Letter";
        var printWindow = window.open('InvoiceReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>' + title + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    //LSS-5646 - Set report content height based on window height.
    function resizeContainer() {
        var windowHeight = $(window).height();
        // $("#PdfParentContainer").height(windowHeight - reportHeaderHeight - 110);
        $("#PdfParentContainer").height(windowHeight - 115);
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