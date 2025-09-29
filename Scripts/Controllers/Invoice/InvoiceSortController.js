lssMvcApp.controllerProvider.register("InvoiceSortCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        // $('#layoutHeader').hide(); //Hide the layout header.
        //$('#layoutFooter').hide(); //Hide the layout footer.

        commonLssService.setTitle("Invoice Sort");

        $scope.isSorting = false;
        $scope.Labels = commonLssService.getCurrentLabels();


        $scope.LabelsCommon = GetScreenLocalizationLabels("CommonScreenResources");

        $scope.InvSortGridOptions = {
            selectable: false, sortable: false, navigatable: false,
            groupable: false,
            resizable: false, pageable: false,
            reorderable: false, filterable: false
        };

        // Invoice sort List Grid
        $scope.InvSortGridOptions.dataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getInvoiceSortCriteriaAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        employeeId: localStorageService.get("userProfileData").EmployeeId,
                        phase: localStorageService.get("invPhaseCode")
                    }
                }
            },
            schema: {
                data: "SortOrder",
                model: {
                    id: "",
                    fields: {
                        InvoiceKey: { type: "string", editable: false },
                        SortOrder: { type: "string", editable: false },
                        Sequence: { type: "string", editable: false },
                        InvoiceText: { type: "string", editable: false }
                    }
                },
                total: "TotalRows"
            }
        });

        $scope.InvSortGridOptions.columns = [
            {
                field: "SortOrder", title: $scope.Labels.lblSelect, width: '85px',
                template: '<input type="checkbox" width="20px" class="checkbox" name="#=InvoiceKey#" #= SortOrder != null && (SortOrder.toLowerCase() == "asc" ||SortOrder.toLowerCase() == "desc" ) ? "checked=checked" : ""# /> '
            },
            { field: "InvoiceText", title: $scope.Labels.InvoiceField },
            {
                field: "SortOrder", title: $scope.Labels.SortOrder,
                template: '<label style="font-weight:500 !important"><input type="radio" class="radioButton" name="#=InvoiceKey#" value="asc" #= SortOrder != null && SortOrder.toLowerCase() == "asc"  ? "checked=checked" : ""# /> ' + $scope.Labels.Asc + '</label> ' +
                        '<label style="font-weight:500 !important"><input type="radio" class="radioButton" name="#=InvoiceKey#" value="desc" #= SortOrder != null && SortOrder.toLowerCase() == "desc" ? "checked=checked" : ""# /> ' + $scope.Labels.Desc + '</label> ' +
                        '<label hidden><input type="radio" hidden class="radioButton" name="#=InvoiceKey#" value="" #= SortOrder == null ? "checked=checked" : ""# /> ' + $scope.Labels.Excluded + '</label>'
            }
        ];


        $scope.InvSortGridOptions.dataBound = function (e) {
            if (!$scope.isSorting) {
                $scope.isSorting = true;
                $scope.SortGridToSequence();
                $scope.CheckRowsForClass();
            }
        };
        //$scope.InvSortGridOptions.height = '430px';
        $('#InvSortGrid').on('click', '.radioButton', function () {
            $scope.InvSortGrid = $('#InvSortGrid').data("kendoGrid");
            var dataItem = $scope.InvSortGrid.dataItem($(this).closest('tr'));
            if (this.value == '') {
                dataItem.SortOrder = null;
                // $scope.MoveRowAtBottom(dataItem.uid);
            }
            else {
                dataItem.SortOrder = this.value;
                // $scope.MoveRowAtTop(dataItem.uid);
            }
            //$scope.CheckRowsForClass();
        });

        $('#InvSortGrid').on('click', '.checkbox', function () {
            $scope.InvSortGrid = $('#InvSortGrid').data("kendoGrid");
            var dataItem = $scope.InvSortGrid.dataItem($(this).closest('tr'));
            if (this.checked == '') {
                dataItem.SortOrder = null;
                $scope.MoveRowAtBottom(dataItem.uid);
            }
            else {
                if (dataItem.SortOrder == null)
                    dataItem.SortOrder = "Asc";
                $scope.MoveRowAtTop(dataItem.uid);
            }
            $scope.CheckRowsForClass();
        });

        $scope.CheckRowsForClass = function () {
            var selectedRadios = $("#InvSortGrid").find("tbody > tr input[type=radio]")
               .map(function () {
                   return {
                       checked: $(this).is(":checked"),
                       value: $(this).attr("value"),
                       row: $(this).closest('tr')
                   }
               });
            $.each(selectedRadios, function (key, value) {
                if (value.checked) {
                    if (value.value === "asc" || value.value === "desc") {
                        $(value.row).addClass('k-state-selected moveOrder');
                    }
                    else {
                        $(value.row).removeClass('k-state-selected moveOrder');
                    }
                }
            });

            $scope.selectedcheckboxcount = $("#InvSortGrid").find("tbody > tr input[type=checkbox]:checked").length;

        };

        $scope.Apply = function () {
            var xml = $scope.GenerateXml();
            if (JSON.parse(localStorageService.get("invoiceSortList")) == "") {

                showLssNotification('', $scope.Labels.lblMsg, 'Error');
                return;

            }
            localStorageService.add("invoiceSortXml", xml);
            localStorageService.add("newSort","TRUE");
            $scope.Cancel();
        };

        $scope.GenerateXml = function () {
            var data = $scope.InvSortGridOptions.dataSource.data();
            var sequence = 0;
            var xmlString = '<sort-order>';
            var jsonString = '';
            var textAreaString = '';
            var orderBy = '';
            for (var i = 0; i < data.length; i++) {
                if (data[i].SortOrder !== null) {
                    sequence++;
                    //if (localStorageService.get("invPhaseCode") !== 'IRE' || data[i].InvoiceKey !== 'adjuster_full_name') {
                    data[i].SortOrder = data[i].SortOrder.toUpperCase();
                    data[i].Sequence = sequence;
                    jsonString += '{ field:"' + $scope.GetGridColumnName(data[i].InvoiceKey) + '", dir:"' + data[i].SortOrder + '"},';
                    textAreaString += data[i].InvoiceText + ": " + data[i].SortOrder + ","; //"[Invoice ID:asc,Matter ID:dsc]";
                    if (i > 0) {
                        orderBy += ", ";
                    }
                    orderBy += data[i].InvoiceKey + " " + data[i].SortOrder;
                    xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].InvoiceKey + '">' + data[i].InvoiceText + '</field>';
                    //}
                }
            }

            if (orderBy !== '') {
                orderBy = 'ORDER BY ' + orderBy;
            }
            localStorageService.add("invoiceSortList", JSON.stringify(jsonString));
            localStorageService.add("invoiceSortListForTextArea", textAreaString);
            localStorageService.add("invoiceSortListOrderBy", orderBy);
            localStorageService.add("sortingOrderArr", data);

            return xmlString + '</sort-order>';
        };

        $scope.Cancel = function () {
            var dialogWindow = window.parent.$('#dialog').data("kendoWindow")
            if (dialogWindow) {
                dialogWindow.close();
            }
        };

        $scope.GetGridColumnName = function (field) {
            switch (field) {
                case "firm_invoice_no":
                    return 'FirmInvoiceNo';
                case "Division":
                    return 'Division';
                case "invoice_id":
                    return 'InvoiceID';
                case "invoice_date":
                    return 'InvoiceDate';
                case "Firm":
                    return 'Firm';
                case "total_line_items":
                    return 'TotLineItems';
                case "matter":
                    return 'MatterName';
                case "adjuster_full_name":
                    return 'AdjFullName';
                case "receipt_date":
                    return 'ReceiptDate';
                case "base_amount":
                    return 'BaseAmount';
                case "base_amount":
                    return 'Amount';
                case "line_of_business_cd":
                    return 'LineBussCode';
                case "matter_id":
                    return 'MatterID';
                case "claim_number":
                    return 'ClaimNo';
                case "no_days":
                    return 'NoDays';
                case "currency_cd":
                    return 'CurrencyCd';
                case "MStatus":
                    return 'MStatus';
                case "CheckedOutName":
                    return 'CheckedOutName';
                case "Assigned_Auditor":
                    return 'Auditor';
                default:
                    return field;
            }
        };

        $scope.SortGridToSequence = function () {
            $scope.InvSortGrid = $('#InvSortGrid').data("kendoGrid");

            var data = $scope.InvSortGridOptions.dataSource.data();
            var arrayToSort = new Array();
            var j = 0;
            for (var i = 0; i < data.length; i++) {
                if (data[i].SortOrder !== null) {
                    arrayToSort[j] = { uid: data[i].uid, sequence: data[i].Sequence };
                    j++;
                }
            }
            arrayToSort.sort($scope.sortBy('sequence', false, parseInt));
            for (i = 0; i < arrayToSort.length; i++) {
                var sequence = parseInt(arrayToSort[i].sequence) - 1;
                if ($scope.InvSortGrid.dataSource.total() - 1 >= sequence && sequence >= 0) {
                    $scope.MoveRowPositions(sequence, arrayToSort[i].uid);
                }
            }


            $scope.InvSortGrid.table.kendoSortable({
                filter: ">tbody >tr",
                hint: function (element) { //customize the hint
                    var table = $('<table style="width: 100%;" class="k-grid k-widget"></table>'), hint;
                    table.append(element.clone()); //append the dragged element
                    table.css("opacity", 0.7);
                    return table; //return the hint element
                },
                cursor: "move",
                placeholder: function (element) {
                    return $('<tr colspan="4" class="placeholder"></tr>');
                },
                start: function (e) {
                    if (!e.sender.draggedElement.hasClass("moveOrder")) e.preventDefault();
                },
                change: function (e) {
                    var skip = $scope.InvSortGrid.dataSource.skip();
                    if (typeof skip === 'undefined') {
                        skip = 0;
                    }
                    $scope.MoveRowPositions(newIndex = e.newIndex + skip, e.item.data("uid"));
                    $scope.CheckRowsForClass();
                }
            });

        };

        $scope.MoveRowAtTop = function (uid) {
            $scope.MoveRowPositions($scope.selectedcheckboxcount, uid);
        };

        $scope.MoveRowAtBottom = function (uid) {
            var newIndex = $scope.InvSortGrid.dataSource.total() - 1;
            $scope.MoveRowPositions(newIndex, uid);
        };

        $scope.MoveRowPositions = function (newIdx, ui) {
            var dataItem = $scope.InvSortGrid.dataSource.getByUid(ui);
            $scope.InvSortGrid.dataSource.remove(dataItem);
            $scope.InvSortGrid.dataSource.insert(newIdx, dataItem);
        };

        $scope.sortBy = function (field, reverse, primer) {
            var key = primer ?
                function (x) { return primer(x[field]) } :
                function (x) { return x[field] };

            reverse = !reverse ? 1 : -1;

            return function (a, b) {
                return a = key(a), b = key(b), reverse * ((a > b) - (b > a));
            }
        };
    });
}]);